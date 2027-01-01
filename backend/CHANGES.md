# 📝 Perubahan Backend — WealthyMe

Dokumen ini membandingkan backend **dulu** (3 Mei 2026, commit `769d3dc`, saat README, ARCHITECTURE, dan SCHEMA pertama kali ditulis) dengan **sekarang** (31 Desember 2026, commit `5622a08`).

Untuk kondisi terbaru saja, baca [README.md](README.md), [ARCHITECTURE.md](ARCHITECTURE.md), dan [SCHEMA.md](SCHEMA.md).

---

## 🧭 Ringkasan

| Bagian              | Dulu                                       | Sekarang                                         |
| ------------------- | ------------------------------------------ | ------------------------------------------------ |
| Saldo akun          | Disimpan di kolom `balance`                | Dihitung dari saldo awal + transaksi             |
| Uang                | `Decimal(15,2)`                            | `BigInt`, dalam satuan terkecil                  |
| Waktu               | `Int`, detik                               | `BigInt`, milidetik (kecuali `birthDate`)        |
| Role                | Tabel `role` sendiri                       | Kolom `role` di tabel `user`                     |
| Refresh token       | Disimpan apa adanya                        | Disimpan sebagai hash Argon2                     |
| Access token habis  | Diperbarui otomatis lewat header           | Frontend meminta ke `GET /auth/refresh`          |
| Register            | Client boleh memilih role `admin`          | Selalu menjadi `user`                            |
| Log                 | `console.log` dan `console.error`          | Pino, data rahasia disensor                      |
| Error di luar controller | HTML bawaan Express                   | JSON lewat `error.middleware.ts`                 |

---

## 🗓️ Urutan Perubahan

| Waktu            | Yang terjadi                                                                 | Commit                          |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------- |
| 28 Mei           | `/auth/me` mengirim role sebagai teks, bukan object                          | `bc77469`                       |
| 25 Juni          | Endpoint `GET /auth/refresh` dibuat                                          | `5f3d13c`                       |
| 24–31 Juli       | Filter tipe akun, pembatasan `sortBy`, dan urutan dengan dua kolom           | `8ec4bc6` `7bc01f7` `8d45a1d`   |
| 31 Juli          | Rencana database baru ditulis sebagai komentar di schema                     | `157c01d`                       |
| 30 September     | **Desain database baru**                                                     | `e1f975f`                       |
| 2–8 November     | Waktu menjadi milidetik, Pino dipasang, access token tidak lagi diperbarui otomatis | `592334d` `81b550e` `e05159e` |
| 28 Desember      | Account, auth, category, dan transaction disesuaikan dengan database baru    | `92994ec` `5e8dfc0` `9a077c2` `24b7f82` |
| 31 Desember      | Perbaikan bug kecil, perapian kode, dan pembaruan library                    | `1e8643c` `0908f54` `d55b3b3` `5622a08` |

> Antara 30 September dan 28 Desember, database sudah memakai desain baru tetapi sebagian module masih memakai desain lama. Jadi commit di rentang itu tidak cocok dipakai sebagai titik kembali.

---

## 🏁 Kondisi Awal (3 Mei 2026)

### Yang sudah bagus
- **Struktur module rapi.** Setiap fitur punya `route`, `controller`, dan `service`. Pola ini masih dipakai sampai sekarang.
- **Validasi dengan Zod** sudah ada di semua route yang menerima body.
- **Pengecekan pemilik data** dilakukan dengan satu query: user diambil bersama akun atau category miliknya.
- **Soft delete** untuk transaksi, dan password sudah di-hash dengan Argon2.

### Kelemahan utamanya
Saldo disimpan di tabel `account`, sehingga setiap create, update, delete, dan restore transaksi harus ikut mengubahnya. Satu rumus yang salah membuat saldo salah **selamanya**, karena tidak ada cara menghitung ulang.

---

## 🗄️ Database

> **Analogi:** dulu di laci uang ada kertas bertuliskan saldo yang dicoret setiap ada nota. Sekarang kertasnya dibuang, dan saldo dihitung langsung dari nota.

### Yang berubah per tabel

| Tabel           | Perubahan                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `role`          | **Dihapus.** Diganti kolom `user.role`                                                                      |
| `refresh_token` | `token` menjadi `token_hash`                                                                                |
| `profile`       | `displayName` tidak lagi unik                                                                               |
| `account`       | `balance` dihapus, ditambah `initialBalance` dan `colorName`                                                |
| `category`      | Ditambah `iconName` dan `colorName`. `userId` wajib. Nama unik untuk setiap user                            |
| `transaction`   | Ditambah `userId`, `amountInIdr`, dan `pairTransactionId`. `categoryId` boleh kosong                        |
| `budget`        | **Baru.** Batas pengeluaran per category, berulang setiap bulan                                             |
| `tag`, `transaction_tag` | **Baru.** Label bebas untuk transaksi, seperti hashtag                                             |

### Alasan di baliknya
- **`BigInt` dengan satuan terkecil.** $2.50 disimpan sebagai `250` dan Rp15.000 sebagai `15000`. Tidak ada desimal, jadi tidak ada salah pembulatan saat dijumlahkan.
- **`amountInIdr`** membuat transaksi dengan mata uang berbeda bisa diurutkan dengan benar. $10 lebih besar daripada Rp50.000, walaupun angkanya lebih kecil.
- **`categoryId` boleh kosong.** Dulu category yang sudah dipakai tidak bisa dihapus (`Restrict`). Sekarang bisa: transaksinya tetap ada, hanya category-nya yang menjadi kosong (`SetNull`).
- **Nama di database memakai `snake_case`** lewat `@map`, sedangkan di kode tetap `camelCase`. Nama model di Prisma sekarang diawali huruf besar, misalnya `Prisma.AccountSelect`.
- **Index** disesuaikan dengan cara data diambil, yaitu hampir selalu diawali `userId`.

### ⚠️ Migrasi ini tidak memindahkan data lama
Migrasi `20260930102759_fixing_db_menjadi_design_lebih_baik` menghapus kolom lama lalu membuat kolom baru yang wajib diisi. Akibatnya:
- Migrasi **gagal** kalau tabel `account`, `category`, `profile`, atau `transaction` masih berisi data.
- User lama tetap ada, tetapi **semuanya menjadi role `user`**, termasuk admin, karena tabel `role` dihapus.
- Semua refresh token hilang, jadi semua orang harus login ulang.

---

## 🔑 Auth

### Dulu
- Refresh token disimpan apa adanya. Siapa pun yang bisa membaca database bisa memakainya untuk masuk.
- `role` dikirim oleh client saat register, jadi siapa pun bisa mendaftar sebagai admin.
- Pesan login membedakan "user not found" dan "password not match", sehingga orang bisa menebak email yang terdaftar.
- Kalau access token habis, middleware membuat yang baru dan mengirimnya lewat header `x-new-access-token`.

### Sekarang

**1. Refresh token di-hash.** Hash tidak bisa dicari langsung di database, jadi cookie berisi dua bagian: id baris dan token aslinya.

```ts
return `${storeRefreshToken.id}.${refreshToken}`;
```

> **Analogi:** seperti penitipan barang. Nomor loker (id) untuk menemukan lokernya, dan kunci (token) untuk membuktikan bahwa kamu pemiliknya.

**2. Semua pengecekan refresh token ada di satu fungsi**, `validateRefreshToken`: tanda tangan JWT, hash, device, sudah logout atau belum, dan masa berlakunya. Middleware dan endpoint refresh memakai fungsi yang sama.

**3. Role saat register ditentukan server.**

```ts
export const registerSchema = createUserSchema.omit({ role: true });
```

**4. Access token habis dijawab 401.** Frontend lalu memanggil `GET /auth/refresh`. Access token dan refresh token juga harus milik user yang sama.

**5. Pembuatan refresh token ikut dalam transaksi database** saat login dan register. Kalau salah satu gagal, semuanya dibatalkan.

**6. Pesan login disamakan** menjadi "email or password is wrong!".

---

## 👤 User

| Dulu                                                  | Sekarang                            |
| ----------------------------------------------------- | ----------------------------------- |
| `role` berupa object `{ name: "admin" }`              | `role` berupa teks `"admin"`        |
| Email sudah dipakai saat create dijawab 400           | Dijawab 409                         |
| Email diganti ke milik user lain berakhir error 500   | Dijawab 409                         |
| `sortBy` menerima teks apa pun, yang salah menjadi 500 | Hanya `createdAt` atau `updatedAt` |

Urutan data sekarang memakai dua kolom, misalnya `updatedAt` lalu `id`. Kalau ada dua data dengan waktu yang sama, urutannya tetap dan tidak muncul dua kali di halaman berbeda. Aturan ini berlaku di semua module.

---

## 🪪 Profile

- **Avatar lama dihapus belakangan.** Dulu dihapus sebelum avatar baru di-upload, sehingga upload yang gagal membuat user kehilangan keduanya. Sekarang urutannya: upload, simpan ke database, baru hapus yang lama.

  > **Analogi:** jangan membuang sepatu lama sebelum sepatu baru sampai di rumah.

- **File yang batal dipakai ikut dibersihkan**, misalnya saat upload berhasil tetapi penyimpanan ke database gagal.
- **Hapus avatar tetap berhasil** walaupun filenya sudah tidak ada di Cloudinary. Dulu dijawab 404 dan avatar tidak bisa dihapus.
- **Membuat profile kedua** dijawab 409, dulu 500.
- **Timezone divalidasi**, karena timezone yang salah membuat daftar transaksi error.

---

## 🏦 Account

### Dulu
`balance` dikirim oleh client dan disimpan. Filter tipe hanya bekerja bersama pencarian, dan hasilnya memakai `OR`: mencari "BCA" dengan tipe `bank` menampilkan **semua** akun bank.

### Sekarang

**1. Saldo dihitung saat diminta.** Database menjumlahkan transaksi per tipe dan mata uang, lalu hasilnya digabung di [calculate.utils.ts](src/lib/utils/calculate.utils.ts).

```ts
return account.initialBalance + transactionTotal;
```

Transaksi yang dihapus (`deletedAt` terisi) tidak ikut dijumlahkan. Itulah sebabnya delete dan restore tidak perlu lagi mengubah saldo.

**2. Mengganti mata uang ikut mengonversi `initialBalance`**, kecuali client mengirim saldo awal yang baru.

**3. Sort `balance` dilakukan di kode**, karena saldo bukan kolom di database. Semua akun diambil, dihitung, disamakan ke rupiah, diurutkan, lalu dipotong per halaman. Ini cukup ringan karena akun setiap user sedikit.

**4. Filter memakai `AND`.** Mencari "BCA" dengan tipe `bank` hanya menampilkan akun yang cocok dengan keduanya.

---

## 🏷️ Category

| Dulu                                                 | Sekarang                                          |
| ---------------------------------------------------- | ------------------------------------------------- |
| Hanya `name` dan `type`                              | Ditambah `iconName` dan `colorName`, wajib diisi  |
| Nama boleh sama                                      | Nama unik per user, yang sama dijawab 409         |
| Filter tipe hanya bekerja bersama pencarian, pakai `OR` | Filter tipe berdiri sendiri, pakai `AND`       |
| Category yang sudah dipakai tidak bisa dihapus       | Bisa dihapus, transaksinya tetap ada              |

Dulu `userId` boleh kosong untuk category bawaan sistem, tetapi fitur itu tidak pernah dibuat di service. Sekarang semua category milik user.

---

## 💸 Transaction

Ini module yang paling banyak berubah.

### Bug di versi lama

**1. Saldo bisa rusak saat transaksi diedit.** Nilai baru dikonversi ke mata uang transaksi, bukan ke mata uang akun:

```ts
// versi lama
convertCurrency(effectiveAmount, oldCurrency, effectiveCurrency)
```

Contoh: akun USD punya pengeluaran Rp173.000 (setara $10). Saat catatannya diedit, saldo ditambah $10 lalu dikurangi **173.000 dolar**.

**2. Delete dan restore bisa mengubah saldo berkali-kali**, karena tidak dicek apakah transaksinya memang aktif atau sudah dihapus.

**3. Empat endpoint selalu gagal:**

| Endpoint              | Penyebab                                                              |
| --------------------- | --------------------------------------------------------------------- |
| `GET /`               | Route tidak punya validasi query, jadi `validatedQuery` kosong        |
| `DELETE /receipt`     | Sama seperti di atas                                                  |
| `GET /datatable`      | Schema Zod tidak mengenal `accountId`, jadi nilainya dibuang          |
| `GET /chart`          | Sama seperti `/datatable`                                             |

**4. Struk milik user lain bisa dihapus** lewat `PATCH /`. Struk lama dihapus lebih dulu, sebelum pemilik transaksinya dicek.

**5. Struk hilang setiap transaksi diedit**, walaupun tidak ada struk pengganti.

**6. Perubahan category tidak tersimpan** saat update, karena `categoryId` tidak ikut ditulis.

**7. File struk tertinggal di Cloudinary** saat hapus permanen. Id filenya baru dicari setelah transaksinya terhapus, jadi tidak pernah ditemukan.

### Sekarang

**1. Tidak menyentuh saldo sama sekali.** Bug nomor 1 dan 2 tidak bisa terjadi lagi, bukan karena rumusnya dibetulkan, tetapi karena rumusnya tidak dibutuhkan.

**2. Satu fungsi untuk mengecek pemilik**, dipakai oleh update, delete, restore, hapus struk, dan hapus permanen:

```ts
const transactionData = await findOwnedTransaction(tx, id, accountId, userId);
```

> **Analogi:** dulu setiap pintu punya satpam dengan aturan yang disalin sendiri-sendiri. Sekarang satu satpam untuk semua pintu.

**3. `amountInIdr` dihitung ulang** setiap `amount` atau `currencyCode` berubah, dan dipakai saat data diurutkan berdasarkan `amount`.

**4. Struk lama hanya dihapus kalau ada penggantinya.**

**5. Category dicek pemiliknya** saat create dan update.

**6. Rentang tanggal bawaan** ("seminggu terakhir") dihitung menurut timezone user di [date.utils.ts](src/lib/utils/date.utils.ts). Dulu hasilnya ikut dipengaruhi timezone server.

**7. Amount dibatasi:** harus lebih dari 0 dan maksimal 9 triliun, supaya nilainya aman dikirim sebagai angka di JSON.

---

## 🐷 Budget (baru, 1 Januari 2027)

- **Berulang setiap bulan.** Kolom `startAt` dan `endAt` dihapus lewat migrasi `20270101090000_budget_berulang_setiap_bulan`, karena budget selalu menghitung bulan yang sedang berjalan.
- **Yang terpakai tidak disimpan**, sama seperti saldo akun. Nilainya dihitung dari transaksi, jadi setiap ganti bulan otomatis mulai dari 0 lagi.
- **Mata uang bisa dipilih** lewat kolom baru `currencyCode`. Transaksi dengan mata uang lain dikonversi dulu.
- **Satu category hanya boleh punya satu budget**, dan hanya category `expense`.

---

## 🔖 Tag (baru, 1 Januari 2027)

- **Category tetap wajib, tag hanya tambahan.** Satu transaksi hanya punya satu category, tetapi bisa punya sampai 10 tag.
- **Dikirim berupa nama, bukan id.** Tag yang belum ada dibuat otomatis oleh `findOrCreateTags`, jadi client tidak perlu membuatnya dulu.
- **Dilepas otomatis.** Migrasi `20270101120000_tag_dilepas_otomatis` mengganti `Restrict` menjadi `Cascade`. Tanpa itu, akun yang transaksinya punya tag tidak bisa dihapus.
- **Total per tag dalam rupiah.** Kalau satu transaksi punya dua tag, nilainya dihitung di keduanya, jadi total semua tag bisa lebih besar dari total pengeluaran.

---

## 🧰 Bagian Bersama

- **`createdAt` dan `updatedAt`.** Dulu waktu hanya diambil sekali saat server menyala, jadi semua data mendapat jam yang sama. Sekarang diambil di setiap query.

  > **Analogi:** dulu jam dindingnya mati dan semua orang mencatat jam yang sama.

- **Konversi mata uang** memakai `BigInt`, tahu bahwa rupiah tidak memakai sen, dan membulatkan ke angka terdekat.
- **`BigInt` di JSON.** `JSON.stringify` tidak bisa membaca `BigInt`, jadi [app.ts](src/app.ts) mengubahnya menjadi angka biasa.
- **Log dengan Pino.** Password, token, dan cookie disensor di [log.utils.ts](src/lib/utils/log.utils.ts).
- **Error 500 tidak lagi mengirim detail internal** ke client. Detailnya hanya ada di log.
- **Error dari Multer dan JSON yang rusak** dijawab 400 berupa JSON, dulu berupa HTML.
- **Detail error query** dikirim lewat `errors`, sama seperti body. Dulu lewat `data`, dan isinya tidak menyebut field mana yang salah.
- **`limit` maksimal 100** per halaman.

---

## 🔌 Yang Harus Diubah Client

| Dulu                                      | Sekarang                                              |
| ----------------------------------------- | ----------------------------------------------------- |
| `currency_code`                           | `currencyCode`                                        |
| `balance` saat membuat akun               | `initialBalance`, ditambah `colorName`                |
| Uang dalam desimal (`2.50`)               | Satuan terkecil (`250`)                               |
| Waktu dalam detik                         | Milidetik, kecuali `birthDate`                        |
| Category cukup `name` dan `type`          | Ditambah `iconName` dan `colorName`                   |
| `category` berisi `{ name }`              | `{ id, name, iconName, colorName }`, atau `null`      |
| Membaca header `x-new-access-token`       | Memanggil `GET /auth/refresh` saat mendapat 401       |
| Register mengirim `role`                  | Tidak perlu, nilainya diabaikan                       |

Frontend di project ini sudah mengikuti semuanya.

---

## 📄 Dokumen Lama yang Memang Tidak Cocok

Beberapa bagian dokumen sudah berbeda dengan kode sejak awal, dan sekarang ikut dibetulkan:

- Format response ditulis `"status": "success"`, padahal kodenya mengirim `status` berupa angka dan `success` berupa `true` atau `false`.
- Query transaksi ditulis `?id=`, `startDate`, dan `endDate`. Yang benar `transactionId`, `from_date`, dan `to_date`.
- Filter `categoryId` di `/datatable` dan `groupBy` di `/chart` tidak pernah ada.
- `/chart` ditulis mengirim data agregasi, padahal yang dikirim adalah daftar transaksi.
- `DELETE /permanent` ditulis menghapus semua isi trash, padahal hanya satu transaksi.
- `src/seed/index.ts` tidak pernah ada. Yang ada `src/seed/seed_1.ts`, dan isinya masih kosong.

---

## 🚧 Yang Belum Ada

**Sudah ada di database, belum punya module**
- Transfer antar akun (`transfer_in`, `transfer_out`, `pairTransactionId`).

**Fitur**
- Daftar transaksi yang sudah dihapus. Restore dan hapus permanen ada, tetapi isinya tidak bisa dilihat.
- Ganti password dan nama oleh user sendiri, lupa password, dan verifikasi email.
- Kurs masih angka tetap di [currency.utils.ts](src/lib/utils/currency.utils.ts). `amountInIdr` memakai kurs saat transaksi disimpan.

**Sebelum deploy**
- Hasil `npm run build` belum bisa dijalankan dengan `node`, karena alias `@/` tidak diterjemahkan oleh `tsc`.
- Belum ada tes otomatis dan batas percobaan login.
- Argon2 dijalankan di setiap request untuk mengecek refresh token, padahal Argon2 sengaja dibuat lambat.
- Tabel `transaction` belum punya index `accountId`, padahal saldo dihitung lewat kolom itu.
