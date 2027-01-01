# 🏛️ Backend Architecture — WealthyMe

Dokumen ini menjelaskan pola desain, struktur folder, dan alur request yang digunakan dalam backend WealthyMe.

---

## 📐 Pola Desain: Modular Layered Architecture

Backend WealthyMe menggunakan pola **Modular Layered Architecture** — setiap fitur (module) diorganisir secara mandiri dan di dalamnya dibagi menjadi tiga lapisan yang memiliki tanggung jawab berbeda:

```
┌─────────────────────────────────────────┐
│              HTTP Request               │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│           Middleware Layer              │  ← Validasi, Auth, Upload
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│           Controller Layer             │  ← Terima req, kirim res
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│            Service Layer               │  ← Business logic
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Prisma Client (ORM)           │  ← Akses Database
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│            PostgreSQL DB               │
└─────────────────────────────────────────┘
```

---

## 📁 Struktur Folder Lengkap

```
src/
├── app.ts                      # Inisialisasi Express + middleware global + BigInt ke JSON
├── server.ts                   # Entry point: listen port
│
├── routes/
│   └── index.ts                # Router utama — mount semua module router
│
├── middlewares/
│   ├── access.middleware.ts    # Auth: verifyUser, isAdmin
│   ├── error.middleware.ts     # Menangkap error di luar controller (Multer, JSON rusak)
│   ├── multer.middleware.ts    # File upload handler (avatar, receipt)
│   └── validation.middleware.ts # Validasi body & query pakai Zod
│
├── modules/                    # Setiap folder = 1 fitur bisnis
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.route.ts
│   ├── user/
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   └── user.route.ts
│   ├── profile/
│   │   ├── profile.controller.ts
│   │   ├── profile.service.ts
│   │   └── profile.route.ts
│   ├── account/
│   │   ├── account.controller.ts
│   │   ├── account.service.ts
│   │   └── account.route.ts
│   ├── category/
│   │   ├── category.controller.ts
│   │   ├── category.service.ts
│   │   └── category.route.ts
│   ├── transaction/
│   │   ├── transaction.controller.ts
│   │   ├── transaction.service.ts
│   │   └── transaction.route.ts
│   ├── budget/
│   │   ├── budget.controller.ts
│   │   ├── budget.service.ts
│   │   └── budget.route.ts
│   └── tag/
│       ├── tag.controller.ts
│       ├── tag.service.ts
│       └── tag.route.ts
│
├── lib/
│   ├── prisma/
│   │   └── index.ts            # Singleton Prisma Client + pengisi createdAt & updatedAt
│   ├── types/                  # Zod schema + TS types per module
│   │   ├── auth.type.ts
│   │   ├── user.type.ts
│   │   ├── profile.type.ts
│   │   ├── account.type.ts
│   │   ├── category.type.ts
│   │   ├── transaction.type.ts
│   │   ├── budget.type.ts
│   │   ├── tag.type.ts
│   │   └── params.type.ts      # Query params schema (pagination, filter)
│   └── utils/                  # Fungsi helper
│       ├── response.utils.ts   # Standarisasi format response JSON
│       ├── error.utils.ts      # Class error + error handler terpusat
│       ├── log.utils.ts        # Logger Pino + sensor data rahasia
│       ├── jwt.utils.ts        # Secret & masa berlaku JWT
│       ├── cloudinary.utils.ts # Upload & delete file ke Cloudinary
│       ├── currency.utils.ts   # Konversi mata uang
│       ├── calculate.utils.ts  # Menghitung saldo akun dari transaksi
│       ├── date.utils.ts       # Rentang seminggu terakhir, bulan ini & cek timezone
│       ├── timezone.utils.ts   # Mengambil timezone user dari profile
│       └── validation.utils.ts # Helper validasi tambahan
│
├── generated/
│   └── prisma/                 # Prisma Client auto-generated (jangan diedit)
│
└── seed/                       # Contoh script seed (datanya masih kosong)
```

---

## 🔄 Alur Request (Request Lifecycle)

Berikut alur lengkap dari sebuah request yang masuk hingga response keluar:

```
Client
  │
  ▼
[app.ts] — Global Middleware
  ├── cors()            → Mengizinkan origin frontend
  ├── express.json()    → Parse JSON body
  ├── cookieParser()    → Parse cookie (untuk refresh token)
  ├── bodyParser.json() → Fallback body parsing
  ├── httpLogger        → Mencatat setiap request (menyediakan req.log)
  └── express.urlencoded() → Parse body dari form biasa
  │
  ▼
[routes/index.ts] — Route Dispatch
  └── /api/auth        → authRouter
  └── /api/user        → userRouter
  └── /api/profile     → profileRouter
  └── /api/account     → accountRouter
  └── /api/category    → categoryRouter
  └── /api/transaction → transactionRouter
  └── /api/budget      → budgetRouter
  └── /api/tag         → tagRouter
  │
  ▼
[module/xxx.route.ts] — Per-module Middleware Chain
  ├── accessMiddleware.verifyUser   → Cek JWT + Refresh Token
  ├── accessMiddleware.isAdmin      → Cek role admin (jika diperlukan)
  ├── multer.upload.single(...)     → Handle file upload (jika ada)
  └── validationMiddleware.validateBody/validateQuery  → Validasi Zod
  │
  ▼
[module/xxx.controller.ts] — Controller
  ├── Ekstrak data dari req.validatedBody / req.validatedQuery / req.params
  ├── Panggil service layer
  └── Kirim response via responseUtils
  │
  ▼
[module/xxx.service.ts] — Service (Business Logic)
  ├── Logika bisnis murni
  ├── Akses database via Prisma Client
  └── Throw error jika ada kondisi yang tidak valid
  │
  ▼
[lib/prisma/index.ts] — Prisma Singleton
  ├── Mengisi createdAt & updatedAt otomatis
  └── Query ke PostgreSQL
```

Kalau terjadi error:

```
Error di controller / service  → catchAllErrors (di dalam try/catch controller)
Error di luar controller       → error.middleware.ts → catchAllErrors
  (file bukan gambar, file terlalu besar, JSON rusak)
```

---

## 🧩 Penjelasan Per Lapisan

### 1. Route Layer (`*.route.ts`)
Mendefinisikan endpoint HTTP dan menyusun middleware chain untuk setiap route. Route tidak mengandung logika bisnis sama sekali.

```typescript
// Contoh: auth.route.ts
router.post("/login",
  validationMiddleware.validateBody(loginSchema),  // ← validasi dulu
  authController.login                             // ← baru ke controller
);
```

### 2. Middleware Layer (`middlewares/`)

| Middleware             | Fungsi                                                                        |
| ---------------------- | ----------------------------------------------------------------------------- |
| `verifyUser`           | Memverifikasi Refresh Token dan Access Token, dan memastikan keduanya milik user yang sama. Mengisi `req.userId` dan `req.role`. |
| `isAdmin`              | Memeriksa apakah role user adalah `admin`                                     |
| `upload.single(...)`   | Menerima satu file gambar dari form-data menggunakan Multer, maksimal 20 MB   |
| `validateBody(schema)` | Memvalidasi `req.body` dengan Zod, hasilnya disimpan di `req.validatedBody`. 400 jika gagal |
| `validateQuery(schema)`| Memvalidasi `req.query` dengan Zod, hasilnya disimpan di `req.validatedQuery`. 400 jika gagal |
| `errorMiddleware`      | Menangkap error di luar controller. Harus didaftarkan paling akhir di `app.ts` |

> **Penting:** Zod membuang field yang tidak ada di schema. Kalau controller membaca `req.validatedQuery.accountId`, maka `accountId` harus ada di schema route tersebut.

### 3. Controller Layer (`*.controller.ts`)
Bertugas sebagai jembatan antara HTTP dan service layer. Controller **tidak boleh** mengandung logika bisnis.

Tanggung jawab controller:
- Mengambil data dari `req` (validatedBody, validatedQuery, params, file, userId)
- Memanggil satu atau lebih service method
- Mengembalikan response dengan format standar via `responseUtils`

```typescript
// Contoh pola standar controller
async createAccount(req: Request, res: Response) {
  const { name, type, currencyCode, colorName, initialBalance } =
    req.validatedBody as CreateAccountDTO;
  const userId = req.userId;
  if (!userId) return responseUtils.error(res, 400, "user id is required!");
  try {
    const dto = await accountService.create(
      { name, type, currencyCode, colorName, initialBalance },
      userId,
    );
    return responseUtils.success(res, 201, "account created successfully!", dto);
  } catch (err) {
    return catchAllErrors(res, err);
  }
}
```

### 4. Service Layer (`*.service.ts`)
Tempat semua **business logic** berada. Service berkomunikasi langsung dengan Prisma Client.

Tanggung jawab service:
- Validasi kondisi bisnis (cek duplikasi, cek kepemilikan resource, dll)
- Operasi CRUD via Prisma
- Melempar error jika kondisi tidak terpenuhi (`NotFoundError`, `ConflictError`, dll)

Dua kebiasaan yang dipakai di semua service:
- **Cek pemilik dengan satu query.** User diambil bersama akun, category, atau transaksinya, jadi data milik user lain dianggap tidak ditemukan (404).
- **Urutan memakai dua kolom**, misalnya `[{ updatedAt: "asc" }, { id: "asc" }]`, supaya urutannya tetap saat ada waktu yang sama.

### 5. Lib / Shared Utilities (`lib/`)

#### `response.utils.ts`
Standarisasi format response JSON di seluruh aplikasi:
```json
// Success
{ "status": 200, "success": true, "message": "...", "data": { ... }, "errors": null, "meta": null }

// Error
{ "status": 404, "success": false, "message": "...", "data": null, "errors": { ... }, "meta": null }
```
`meta` berisi data pagination, dan hanya terisi di endpoint daftar.

#### `error.utils.ts`
Handler error terpusat (`catchAllErrors`) — mengubah class error menjadi response HTTP yang tepat:

| Class error                            | Status |
| -------------------------------------- | ------ |
| `ValidationError`, `BadRequestError`   | 400    |
| `UnauthorizedError`                    | 401    |
| `ForbiddenError`                       | 403    |
| `NotFoundError`                        | 404    |
| `ConflictError`                        | 409    |
| Lainnya                                | 500    |

Error 500 yang tidak terduga hanya mengirim "Internal server error". Detailnya dicatat di log.

#### `jwt.utils.ts`
Mengambil secret dari `.env` dan menyimpan masa berlaku Access Token (15 menit) dan Refresh Token (7 hari). Sign dan verify dilakukan di `auth.service.ts`.

#### `log.utils.ts`
Logger Pino. Buat dengan `createLogger({ service: "nama-service" })`. Password, token, dan cookie otomatis diganti `[REDACTED]`, tetapi hanya untuk nama field yang terdaftar di `redact`. Kalau menambah field rahasia baru, daftarkan juga di sana.

#### `currency.utils.ts` & `calculate.utils.ts`
Konversi mata uang dan perhitungan saldo. Lihat bagian **Uang & Saldo** di bawah.

#### `date.utils.ts`
Menghitung rentang "seminggu terakhir" menurut timezone user, dan memeriksa apakah sebuah timezone valid.

#### `cloudinary.utils.ts`
Abstraksi untuk upload file (avatar & receipt) ke Cloudinary dan menghapusnya menggunakan `public_id`.

Urutan mengganti file selalu sama:
1. Upload file baru.
2. Simpan ke database.
3. Hapus file lama dengan `tryDeleteFromCloudinary`. Kalau gagal, cukup dicatat di log.

Kalau langkah 2 gagal, file baru yang terlanjur di-upload dihapus lagi.

---

## 🔐 Sistem Autentikasi

WealthyMe menggunakan strategi **Dual Token Authentication**:

```
Access Token   → 15 menit → header "Authorization: Bearer <token>"
Refresh Token  → 7 hari   → HttpOnly Cookie, hash-nya disimpan di database
```

### Isi cookie refresh token

```
<id baris di tabel refresh_token>.<JWT refresh token>
```

Yang disimpan di database hanya **hash Argon2** dari JWT-nya. Hash tidak bisa dicari langsung, jadi `id` dipakai untuk menemukan barisnya, lalu JWT dicocokkan dengan hash.

### Alur

```
Login / Register
  └── access token di body response, refresh token di cookie

Request biasa (verifyUser)
  ├── Refresh token valid?   → tidak: 401 dan cookie dihapus
  ├── Access token valid?    → tidak: 401
  └── Milik user yang sama?  → tidak: 401

Access token habis (401)
  └── Frontend memanggil GET /auth/refresh → access token baru

Logout
  └── isRevoked = true, cookie dihapus
```

- Semua syarat refresh token dicek di `authService.validateRefreshToken`: tanda tangan JWT, hash, device, `isRevoked`, dan masa berlakunya.
- Refresh token terikat ke device lewat header `User-Agent`. Kalau browser diperbarui dan `User-Agent` berubah, user harus login ulang.
- Role saat register selalu `user`. Admin hanya bisa dibuat oleh admin lain lewat `/api/user`, atau langsung di database.
- `GET /auth/refresh` membaca role terbaru dari database, jadi perubahan role berlaku paling lama 15 menit kemudian.

---

## 💰 Uang & Saldo

### Satuan terkecil
Semua uang disimpan sebagai `BigInt` dalam satuan terkecil mata uangnya:

| Mata uang       | Satuan       | Contoh                     |
| --------------- | ------------ | -------------------------- |
| `IDR`           | Rupiah utuh  | Rp15.000 disimpan `15000`  |
| `USD` `SGD` `EUR` | Sen        | $2.50 disimpan `250`       |

`JSON.stringify` tidak bisa membaca `BigInt`, jadi `app.ts` memasang `json replacer` yang mengubahnya menjadi number.

### Saldo dihitung, bukan disimpan

```
saldo = initialBalance
      + transaksi masuk  (income, transfer_in)
      − transaksi keluar (expense, transfer_out)
```

1. `account.service.ts` meminta database menjumlahkan transaksi per tipe dan mata uang (`groupBy`), tanpa transaksi yang sudah dihapus.
2. `calculate.utils.ts` menggabungkan hasilnya dan mengonversinya ke mata uang akun.

Karena itu module transaction **tidak pernah mengubah akun**. Menambah, mengedit, menghapus, atau memulihkan transaksi otomatis tercermin di saldo.

### `amountInIdr`
Nilai transaksi dalam rupiah, dihitung ulang setiap `amount` atau `currencyCode` berubah. Gunanya supaya transaksi dengan mata uang berbeda bisa diurutkan. Kursnya masih angka tetap di `currency.utils.ts`.

---

## 🕒 Waktu

- Semua waktu memakai **Unix milidetik**, sama seperti `Date.now()`. Pengecualiannya `profile.birthDate`, yang memakai **detik**.
- `createdAt` dan `updatedAt` diisi otomatis oleh extension di `lib/prisma/index.ts`, jadi tidak perlu diisi di service.

---

## 🗑️ Soft Delete pada Transaction

Model `transaction` mengimplementasikan **Soft Delete** menggunakan field `deletedAt`:

- `deletedAt = null` → transaksi aktif
- `deletedAt = <unix milidetik>` → transaksi sudah dihapus (masuk trash) dan tidak dihitung di saldo
- Ada endpoint khusus `PATCH /restore` untuk memulihkan transaksi
- Ada endpoint `DELETE /permanent` untuk menghapus satu transaksi secara permanen, beserta file receipt-nya. Transaksinya harus sudah di-soft delete dulu
- Belum ada endpoint untuk melihat isi trash

---

## 📦 Konfigurasi TypeScript

Alias path `@/` di-resolve ke `src/` menggunakan `tsconfig.json`, sehingga import selalu bersih:

```typescript
// Tanpa alias → buruk
import { prisma } from "../../lib/prisma/index.js";

// Dengan alias @/ → bersih
import { prisma } from "@/lib/prisma/index.js";
```

---

## 🌱 Database Seed

Folder `src/seed/` berisi contoh script untuk mengisi data awal. Datanya masih kosong, jadi isi dulu sebelum dijalankan:

```bash
npx tsx src/seed/seed_1.ts
```
