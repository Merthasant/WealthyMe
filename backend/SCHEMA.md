# 📊 Schema — WealthyMe Backend

Dokumen ini menjelaskan **Entity Relationship Diagram (ERD)** database dan seluruh **API Endpoint** yang tersedia.

---

## 🗺️ Entity Relationship Diagram (ERD)

### Diagram Relasi

```
user
 ├── 1 : n ── refresh_token
 ├── 1 : 1 ── profile
 ├── 1 : n ── account ───── 1 : n ──┐
 ├── 1 : n ── category ──── 1 : n ──┤   (category boleh kosong)
 ├── 1 : n ─────────────────────────┴── transaction
 │                                        ├── 1 : 1 ── transaction      (pasangan transfer)
 │                                        └── n : n ── tag              (lewat transaction_tag)
 ├── 1 : n ── budget ────── n : 1 ── category
 └── 1 : n ── tag
```

> 🚧 Pasangan transfer sudah ada di database, tetapi belum punya endpoint.

### Apa yang terjadi saat data dihapus

| Yang dihapus  | Akibatnya                                                              |
| ------------- | ---------------------------------------------------------------------- |
| `user`        | Semua data miliknya ikut terhapus                                      |
| `account`     | Semua transaksi di akun itu ikut terhapus **permanen**                 |
| `category`    | Transaksinya tetap ada dengan `categoryId` kosong, budget-nya ikut terhapus |
| `transaction` | Pasangan transfernya tetap ada, `pairTransactionId`-nya dikosongkan    |

Hubungan di `transaction_tag` dilepas otomatis saat transaksi atau tag-nya dihapus (`Cascade`). Menghapus tag tidak menghapus transaksinya.

---

### Aturan Umum

- **Nama.** Tabel dan kolom di PostgreSQL memakai `snake_case` (`user_id`), sedangkan di kode dan API memakai `camelCase` (`userId`). Tabel di bawah memakai nama di kode.
- **Uang** memakai `BigInt` dalam satuan terkecil: IDR dalam rupiah utuh, sedangkan USD, SGD, dan EUR dalam sen. `$2.50` menjadi `250`.
- **Waktu** memakai `BigInt` Unix **milidetik**, kecuali `birthDate` yang memakai **detik**.
- Semua tabel kecuali `transaction_tag` punya `createdAt` dan `updatedAt`, yang diisi otomatis.

### Detail Model

#### `user`
Entitas utama aplikasi. Setiap user memiliki satu profile, dan banyak akun, category, serta transaksi.

| Field       | Tipe     | Keterangan                              |
| ----------- | -------- | --------------------------------------- |
| `id`        | String   | UUID, Primary Key                       |
| `name`      | String   | Nama lengkap user                       |
| `email`     | String   | Unik, digunakan untuk login             |
| `password`  | String   | Di-hash dengan Argon2                   |
| `role`      | Enum     | `admin` \| `user` (default: `user`)     |

---

#### `refresh_token`
Menyimpan refresh token per device untuk mendukung **multi-device session** dan **token revocation**.

| Field       | Tipe    | Keterangan                                      |
| ----------- | ------- | ----------------------------------------------- |
| `id`        | String  | UUID, Primary Key. Ikut disimpan di cookie      |
| `tokenHash` | String  | Hash Argon2 dari refresh token, UNIQUE          |
| `isRevoked` | Boolean | `true` = sudah logout atau tidak berlaku        |
| `expiredAt` | BigInt  | Kapan token kedaluwarsa (7 hari setelah dibuat) |
| `device`    | String  | User-Agent string (identifikasi device)         |
| `userId`    | String  | FK → `user.id`                                  |

---

#### `profile`
Informasi tambahan user. Relasi **1-to-1** dengan `user`.

| Field           | Tipe    | Keterangan                                       |
| --------------- | ------- | ------------------------------------------------ |
| `id`            | String  | UUID, Primary Key                                |
| `displayName`   | String? | Nama tampilan, opsional                          |
| `birthDate`     | BigInt? | Unix timestamp dalam **detik**, opsional         |
| `profession`    | String? | Pekerjaan, opsional                              |
| `avatarUrl`     | String? | URL gambar dari Cloudinary                       |
| `avatarPublicId`| String? | Public ID Cloudinary (untuk hapus)               |
| `timezone`      | String  | Timezone user (misal: `Asia/Jakarta`)            |
| `userId`        | String  | FK → `user.id` (UNIQUE)                          |

---

#### `account`
Representasi dompet/rekening milik user. Setiap akun memiliki banyak transaksi.

| Field            | Tipe        | Keterangan                                      |
| ---------------- | ----------- | ----------------------------------------------- |
| `id`             | String      | UUID, Primary Key                               |
| `name`           | String      | Nama akun (misal: "BCA", "GoPay")               |
| `type`           | Enum        | `cash` \| `e_wallet` \| `bank` \| `investment` (default: `cash`) |
| `initialBalance` | BigInt      | Saldo awal, dalam satuan terkecil               |
| `currencyCode`   | Enum        | `IDR` \| `USD` \| `SGD` \| `EUR`                |
| `colorName`      | String      | Nama warna untuk tampilan                       |
| `userId`         | String      | FK → `user.id`                                  |

> `balance` **bukan kolom**. Nilainya dihitung dari `initialBalance` dan transaksi setiap kali akun diambil.

---

#### `category`
Kategori transaksi milik user. Nama unik untuk setiap user.

| Field       | Tipe   | Keterangan                              |
| ----------- | ------ | --------------------------------------- |
| `id`        | String | UUID, Primary Key                       |
| `name`      | String | Nama kategori, UNIQUE bersama `userId`  |
| `type`      | Enum   | `income` \| `expense`                   |
| `iconName`  | String | Nama ikon untuk tampilan                |
| `colorName` | String | Nama warna untuk tampilan               |
| `userId`    | String | FK → `user.id`                          |

---

#### `transaction`
Inti dari aplikasi — mencatat setiap pemasukan/pengeluaran. Mengimplementasikan **soft delete**.

| Field               | Tipe    | Keterangan                                              |
| ------------------- | ------- | ------------------------------------------------------- |
| `id`                | String  | UUID, Primary Key                                       |
| `amount`            | BigInt  | Jumlah transaksi, dalam satuan terkecil `currencyCode`  |
| `amountInIdr`       | BigInt  | Nilai `amount` dalam rupiah, untuk mengurutkan          |
| `type`              | Enum    | `income` \| `expense` \| `transfer_in` \| `transfer_out` |
| `note`              | String? | Catatan opsional                                        |
| `transactionAt`     | BigInt  | Waktu transaksi terjadi                                 |
| `deletedAt`         | BigInt? | Null = aktif, isi = soft deleted (ada di trash)         |
| `receiptUrl`        | String? | URL bukti transaksi dari Cloudinary                     |
| `receiptPublicId`   | String? | Public ID Cloudinary untuk hapus receipt                |
| `currencyCode`      | Enum    | `IDR` \| `USD` \| `SGD` \| `EUR`                        |
| `pairTransactionId` | String? | FK → `transaction.id` (UNIQUE), 🚧 untuk transfer       |
| `userId`            | String  | FK → `user.id`                                          |
| `accountId`         | String  | FK → `account.id`                                       |
| `categoryId`        | String? | FK → `category.id`                                      |

---

#### `budget`
Batas pengeluaran untuk satu category, berulang otomatis setiap bulan. Yang sudah terpakai tidak disimpan, tetapi dihitung dari transaksi bulan ini.

| Field          | Tipe    | Keterangan                                                  |
| -------------- | ------- | ----------------------------------------------------------- |
| `id`           | String  | UUID, Primary Key                                           |
| `name`         | String  | Nama budget                                                 |
| `note`         | String? | Catatan opsional                                            |
| `colorName`    | String  | Nama warna untuk tampilan                                   |
| `limitAmount`  | BigInt  | Batas pengeluaran setiap bulan, dalam satuan terkecil       |
| `currencyCode` | Enum    | Mata uang batasnya                                          |
| `userId`       | String  | FK → `user.id`                                              |
| `categoryId`   | String  | FK → `category.id`, UNIQUE bersama `userId`                 |

---

#### `tag` & `transaction_tag`
Label bebas untuk transaksi. Satu transaksi bisa punya banyak tag, dan sebaliknya.

| Tabel             | Field           | Tipe   | Keterangan                                        |
| ----------------- | --------------- | ------ | ------------------------------------------------- |
| `tag`             | `id`            | String | UUID, Primary Key                                 |
| `tag`             | `name`          | String | Huruf kecil tanpa `#`, UNIQUE bersama `userId`    |
| `tag`             | `colorName`     | String | Nama warna untuk tampilan                         |
| `tag`             | `userId`        | String | FK → `user.id`                                    |
| `transaction_tag` | `transactionId` | String | FK → `transaction.id`, Primary Key bersama `tagId` |
| `transaction_tag` | `tagId`         | String | FK → `tag.id`                                     |

---

### Enum Types

| Enum              | Values                                              |
| ----------------- | --------------------------------------------------- |
| `roles`           | `admin`, `user`                                     |
| `walletType`      | `cash`, `e_wallet`, `bank`, `investment`            |
| `currencyType`    | `IDR`, `USD`, `SGD`, `EUR`                          |
| `transactionType` | `income`, `expense`, `transfer_in`, `transfer_out`  |
| `categoryType`    | `income`, `expense`                                 |

---

## 🌐 API Endpoints

**Base URL:** `http://localhost:8000/api`

> 🔒 = Memerlukan autentikasi (Header: `Authorization: Bearer <access_token>` + Cookie: `refreshToken`)
> 👑 = Memerlukan role `admin`

### Query untuk endpoint daftar

Dipakai di `GET /user`, `GET /account`, `GET /category`, `GET /budget`, `GET /tag`, dan `GET /transaction/datatable`:

| Query       | Nilai                              | Default     |
| ----------- | ---------------------------------- | ----------- |
| `page`      | Angka mulai dari 1                 | `1`         |
| `limit`     | 1 sampai 100                       | `10`        |
| `search`    | Teks bebas                         | kosong      |
| `sortBy`    | `createdAt`, `updatedAt`, dan tambahan di beberapa endpoint | `updatedAt` |
| `sortOrder` | `asc`, `desc`                      | `asc`       |

`search` dan filter `type` digabung dengan **AND**: datanya harus cocok dengan keduanya.

---

### 🔑 Auth — `/api/auth`

| Method | Endpoint    | Auth | Deskripsi                                          |
| ------ | ----------- | ---- | -------------------------------------------------- |
| `POST` | `/login`    | ❌   | Login dengan email & password. Mengembalikan access token & set refresh token cookie. |
| `POST` | `/register` | ❌   | Registrasi user baru dan langsung login. Role selalu `user`. |
| `GET`  | `/refresh`  | 🍪   | Membuat access token baru. Cukup cookie `refreshToken`, tanpa header. |
| `POST` | `/logout`   | 🔒   | Logout — revoke refresh token, hapus cookie.       |
| `GET`  | `/me`       | 🔒   | Mendapatkan data user yang sedang login.           |

**Request Body — `POST /login`**
```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**Request Body — `POST /register`**
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "yourpassword",
  "confPassword": "yourpassword"
}
```

**Data — `GET /refresh`**
```json
{ "accessToken": "<new_access_token>" }
```

---

### 👤 User — `/api/user`

> Semua endpoint memerlukan 🔒 + 👑
>
> Admin tidak bisa menghapus akunnya sendiri atau mengubah role-nya sendiri menjadi `user` (403), supaya selalu ada minimal satu admin.

| Method   | Endpoint  | Deskripsi                              |
| -------- | --------- | -------------------------------------- |
| `GET`    | `/`       | Ambil semua user (dengan pagination)   |
| `GET`    | `/:id`    | Ambil satu user berdasarkan ID         |
| `POST`   | `/`       | Buat user baru (admin)                 |
| `PATCH`  | `/:id`    | Update data user                       |
| `DELETE` | `/:id`    | Hapus user                             |

**Request Body — `POST /`** (di `PATCH` semuanya opsional)
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "yourpassword",
  "confPassword": "yourpassword",
  "role": "user"
}
```

**Query Params — `GET /`**
```
?page=1&limit=10&search=budi&sortBy=createdAt&sortOrder=desc
```

---

### 🪪 Profile — `/api/profile`

| Method  | Endpoint  | Auth | Deskripsi                                |
| ------- | --------- | ---- | ---------------------------------------- |
| `GET`   | `/`       | 🔒   | Ambil profile user yang sedang login. 404 jika belum punya |
| `POST`  | `/`       | 🔒   | Buat profile (upload avatar via multipart/form-data). 409 jika sudah punya |
| `PATCH` | `/`       | 🔒   | Update profile (bisa ganti avatar)       |
| `PATCH` | `/avatar` | 🔒   | Hapus avatar saja                        |

**Form Data — `POST /` & `PATCH /`**
```
avatar      (file gambar, maksimal 20 MB, opsional)
displayName (string, opsional)
birthDate   (number - unix timestamp dalam detik, opsional)
profession  (string, opsional)
timezone    (string, required pada create, harus timezone yang valid)
```

---

### 🏦 Account — `/api/account`

| Method   | Endpoint | Auth | Deskripsi                                |
| -------- | -------- | ---- | ---------------------------------------- |
| `POST`   | `/`      | 🔒   | Buat akun/dompet baru                    |
| `GET`    | `/`      | 🔒   | Ambil semua akun milik user, dengan `balance` |
| `GET`    | `/summary` | 🔒 | Total saldo semua akun                   |
| `GET`    | `/:id`   | 🔒   | Ambil satu akun berdasarkan ID, dengan `balance` |
| `PATCH`  | `/:id`   | 🔒   | Update akun                              |
| `DELETE` | `/:id`   | 🔒   | Hapus akun **beserta semua transaksinya** |

**Request Body — `POST /`** (di `PATCH` semuanya opsional)
```json
{
  "name": "BCA Utama",
  "type": "bank",
  "currencyCode": "IDR",
  "colorName": "blue",
  "initialBalance": 5000000
}
```

Kalau `PATCH` mengganti `currencyCode` tanpa `initialBalance`, saldo awalnya dikonversi otomatis ke mata uang baru.

**Data — `GET /summary`**
```json
{ "totalBalance": 5043250, "currencyCode": "IDR" }
```
Kalau mata uang semua akun sama, totalnya memakai mata uang itu. Kalau campur, memakai IDR.

`balance` hanya ada di response `GET`. Response `POST`, `PATCH`, dan `DELETE` berisi `initialBalance` saja.

**Query Params — `GET /`**
```
?type=bank&search=bca&sortBy=balance&sortOrder=desc&page=1&limit=10
```
- `type`: `cash`, `e_wallet`, `bank`, `investment`, atau `all` (default)
- `sortBy` tambahan: `balance`, dibandingkan dalam rupiah

---

### 🏷️ Category — `/api/category`

| Method   | Endpoint | Auth | Deskripsi                                         |
| -------- | -------- | ---- | ------------------------------------------------- |
| `GET`    | `/`      | 🔒   | Ambil semua kategori milik user                   |
| `GET`    | `/:id`   | 🔒   | Ambil satu kategori                               |
| `POST`   | `/`      | 🔒   | Buat kategori. 409 jika namanya sudah dipakai     |
| `PATCH`  | `/:id`   | 🔒   | Update kategori. 409 jika namanya sudah dipakai, atau `type` diganti padahal sudah dipakai transaksi atau budget |
| `DELETE` | `/:id`   | 🔒   | Hapus kategori. Transaksinya tetap ada tanpa kategori, budget-nya ikut terhapus |

**Request Body — `POST /`** (di `PATCH` semuanya opsional)
```json
{
  "name": "Investasi Saham",
  "type": "expense",
  "iconName": "wallet",
  "colorName": "green"
}
```

**Query Params — `GET /`**
```
?type=income&search=makan&page=1&limit=10
```
- `type`: `income`, `expense`, atau `all` (default)

---

### 💸 Transaction — `/api/transaction`

Semua endpoint memerlukan query `accountId`, kecuali `/chart`. Kolom **Query** menunjukkan mana yang juga memerlukan `transactionId`.

| Method   | Endpoint     | Auth | Query                         | Deskripsi                                       |
| -------- | ------------ | ---- | ----------------------------- | ----------------------------------------------- |
| `GET`    | `/`          | 🔒   | `accountId` + `transactionId` | Ambil satu transaksi                            |
| `GET`    | `/datatable` | 🔒   | `accountId` (opsional)        | Ambil transaksi dengan filter, pagination, sort |
| `GET`    | `/chart`     | 🔒   | `accountId` (opsional)        | Ambil semua transaksi di rentang tanggal untuk grafik |
| `POST`   | `/`          | 🔒   | `accountId`                   | Buat transaksi baru (bisa upload receipt)       |
| `PATCH`  | `/`          | 🔒   | `accountId` + `transactionId` | Update transaksi                                |
| `DELETE` | `/`          | 🔒   | `accountId` + `transactionId` | Soft delete transaksi                           |
| `PATCH`  | `/restore`   | 🔒   | `accountId` + `transactionId` | Pulihkan transaksi dari trash                   |
| `DELETE` | `/receipt`   | 🔒   | `accountId` + `transactionId` | Hapus receipt saja dari transaksi               |
| `DELETE` | `/permanent` | 🔒   | `accountId` + `transactionId` | Hapus permanen satu transaksi yang ada di trash |

**Query Params — `GET /datatable`**
```
?accountId=xxx&type=expense&search=makan&from_date=<unix ms>&to_date=<unix ms>
&sortBy=transactionAt&sortOrder=desc&page=1&limit=10
```
- `accountId`: kalau kosong, yang diambil adalah transaksi dari semua akun
- `type`: `income`, `expense`, atau `all` (default)
- `search` mencari di `note`
- `tagId` (opsional): hanya transaksi yang punya tag itu
- `sortBy` tambahan: `transactionAt` (default di endpoint ini) dan `amount`, yang dibandingkan lewat `amountInIdr`

**Query Params — `GET /chart`**
```
?accountId=xxx&type=all&from_date=<unix ms>&to_date=<unix ms>
```
Tanpa `accountId`, yang diambil adalah transaksi dari semua akun.

**Data — `GET /chart`**
```json
{ "endBalance": 5043250, "endBalanceInIdr": 5043250, "transactions": [] }
```
- `endBalance`: saldo di akhir `to_date`, tidak terpengaruh `type`. Mata uangnya sama dengan akun yang dipilih, atau sama dengan `GET /account/summary` kalau tanpa `accountId`
- `transactions`: setiap transaksi berisi `amount`, `amountInIdr`, `type`, `currencyCode`, `transactionAt`, `category` (`id`, `name`, `colorName`, atau `null`), dan `transactionTags`

Datanya tidak dikelompokkan. Pengelompokan per hari, bulan, tahun, category, atau tag dilakukan di frontend, begitu juga saldo berjalannya.

> Di `/datatable` dan `/chart`, tanggal yang tidak diisi memakai **seminggu terakhir** menurut timezone di profile. Karena itu user harus sudah punya profile, kalau belum dijawab 404.

**Form Data — `POST /` & `PATCH /`** (multipart/form-data, di `PATCH` semuanya opsional)
```
receipt       (file gambar, maksimal 20 MB, opsional)
amount        (bilangan bulat dalam satuan terkecil, 1 sampai 9.000.000.000.000, required)
type          (income | expense, required)
categoryId    (string UUID, harus milik user dan tipenya sama dengan `type`, required)
transactionAt (number - unix timestamp dalam milidetik, required)
note          (string, maksimal 255 karakter, opsional)
currencyCode  (IDR | USD | SGD | EUR, required)
tags          (nama tag dipisah koma, misal "kantor,liburan", maksimal 10, opsional)
```
- Tag yang belum ada dibuat otomatis.
- Di `PATCH`, `tags` mengganti semua tag lama. Kirim string kosong untuk melepas semuanya.

**Contoh data transaksi**
```json
{
  "id": "…",
  "amount": 250,
  "amountInIdr": 43250,
  "currencyCode": "USD",
  "type": "expense",
  "note": "kopi",
  "transactionAt": 1798700000000,
  "receiptUrl": null,
  "category": { "id": "…", "name": "Makan", "iconName": "utensils", "colorName": "orange" },
  "transactionTags": [{ "tag": { "id": "…", "name": "kantor", "colorName": "gray" } }],
  "createdAt": 1798700000000,
  "updatedAt": 1798700000000
}
```

---

### 🐷 Budget — `/api/budget`

| Method   | Endpoint | Auth | Deskripsi                                                              |
| -------- | -------- | ---- | ---------------------------------------------------------------------- |
| `GET`    | `/`      | 🔒   | Ambil semua budget milik user, beserta yang sudah terpakai bulan ini   |
| `GET`    | `/:id`   | 🔒   | Ambil satu budget                                                      |
| `POST`   | `/`      | 🔒   | Buat budget. 400 jika kategorinya bukan `expense`, 409 jika kategorinya sudah punya budget |
| `PATCH`  | `/:id`   | 🔒   | Update budget, aturan kategorinya sama dengan `POST`                   |
| `DELETE` | `/:id`   | 🔒   | Hapus budget. Transaksinya tidak berubah                               |

**Request Body — `POST /`** (di `PATCH` semuanya opsional)
```json
{
  "name": "Makan bulanan",
  "limitAmount": 1500000,
  "currencyCode": "IDR",
  "categoryId": "…",
  "colorName": "orange",
  "note": "opsional, maksimal 255 karakter"
}
```
- `limitAmount`: bilangan bulat dalam satuan terkecil, 1 sampai 9.000.000.000.000
- Di `PATCH`, kalau `currencyCode` diganti tanpa `limitAmount` baru, batas lamanya dikonversi otomatis.

Response-nya ditambah `spentAmount`, yaitu total pengeluaran di kategori itu **bulan ini** dalam mata uang budget. Kecuali di `DELETE`, field itu tidak dikirim.

Awal dan akhir bulan mengikuti timezone di profile, jadi user harus sudah punya profile. Kalau belum dijawab 404.

**Query Params — `GET /`**
```
?search=makan&page=1&limit=10&sortBy=createdAt&sortOrder=desc
```
- `search`: nama budget atau nama kategori

---

### 🔖 Tag — `/api/tag`

| Method   | Endpoint | Auth | Deskripsi                                                            |
| -------- | -------- | ---- | -------------------------------------------------------------------- |
| `GET`    | `/`      | 🔒   | Ambil semua tag milik user, beserta pengeluarannya bulan ini         |
| `POST`   | `/`      | 🔒   | Buat tag. 409 jika namanya sudah dipakai                             |
| `PATCH`  | `/:id`   | 🔒   | Update tag. 409 jika namanya sudah dipakai                           |
| `DELETE` | `/:id`   | 🔒   | Hapus tag. Transaksinya tetap ada tanpa tag itu                      |

**Request Body — `POST /`** (di `PATCH` semuanya opsional)
```json
{
  "name": "kantor",
  "colorName": "blue"
}
```
- `name`: huruf, angka, `-`, dan `_`, maksimal 30 karakter. Selalu disimpan dengan huruf kecil, dan `#` di depan dihapus.

Di `GET /`, setiap tag ditambah `spentInIdr`, yaitu total pengeluaran **bulan ini** dalam rupiah. Bulannya mengikuti timezone di profile, jadi user yang belum punya profile dijawab 404.

---

## 📡 Format Response Standar

Semua endpoint menggunakan format response yang konsisten:

### ✅ Success
```json
{
  "status": 200,
  "success": true,
  "message": "transactions founded successfully!",
  "data": [ ... ],
  "errors": null,
  "meta": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
}
```
`meta` hanya terisi di endpoint daftar.

### ❌ Error
```json
{
  "status": 401,
  "success": false,
  "message": "unauthenticated!",
  "data": null,
  "errors": null,
  "meta": null
}
```

### ❌ Error Validasi
```json
{
  "status": 400,
  "success": false,
  "message": "validation error",
  "data": null,
  "errors": {
    "errors": [],
    "properties": {
      "name": { "errors": ["name must be at least 2 characters"] }
    }
  },
  "meta": null
}
```

### 🔄 Access Token Kedaluwarsa
Access token yang habis dijawab `401` dengan pesan `access token is expired!`. Frontend lalu memanggil `GET /auth/refresh`, menyimpan access token barunya, dan mengulang request tadi.

---

## 🔑 HTTP Status Codes

| Code  | Keterangan                                      |
| ----- | ----------------------------------------------- |
| `200` | OK — Request berhasil                           |
| `201` | Created — Resource berhasil dibuat              |
| `400` | Bad Request — Input tidak valid / format salah, termasuk email atau password salah |
| `401` | Unauthorized — Tidak terautentikasi atau token tidak berlaku |
| `403` | Forbidden — Tidak punya akses (bukan admin), atau admin menghapus dirinya sendiri |
| `404` | Not Found — Resource tidak ditemukan atau milik user lain |
| `409` | Conflict — Duplikasi data (email, nama kategori, profile) |
| `500` | Internal Server Error — Error tak terduga       |
