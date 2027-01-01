# 💰 WealthyMe — Backend

REST API server untuk aplikasi manajemen keuangan pribadi **WealthyMe**. Dibangun dengan **Node.js + TypeScript + Express + Prisma + PostgreSQL**.

## 📚 Dokumen Lain

- [ARCHITECTURE.md](ARCHITECTURE.md) — struktur folder, alur request, autentikasi, dan cara saldo dihitung
- [SCHEMA.md](SCHEMA.md) — tabel database dan semua endpoint API
- [CHANGES.md](CHANGES.md) — apa saja yang berubah sejak Mei 2026 dan alasannya

---

## 📋 Tech Stack

| Layer          | Teknologi                          |
| -------------- | ---------------------------------- |
| Runtime        | Node.js (ESM)                      |
| Language       | TypeScript 5                       |
| Framework      | Express 5                          |
| ORM            | Prisma 7 (`@prisma/client`)        |
| Database       | PostgreSQL                         |
| Auth           | JWT (Access Token + Refresh Token) |
| File Upload    | Multer + Cloudinary                |
| Hashing        | Argon2                             |
| Validation     | Zod 4                              |
| Logging        | Pino + pino-http                   |
| Dev Server     | Nodemon + tsx                      |

---

## ⚙️ Prasyarat

Pastikan kamu sudah menginstall:

- **Node.js** 20.19+, 22.12+, atau 24+ (syarat dari Prisma 7)
- **PostgreSQL** (lokal atau cloud)
- **npm**
- Akun **Cloudinary** (untuk upload avatar & receipt)

---

## 🚀 Instalasi

### 1. Clone & Masuk Folder Backend

```bash
cd backend
```

### 2. Install Dependensi

```bash
npm install
```

### 3. Konfigurasi Environment Variables

Buat file `.env` di root folder `backend/`, lalu salin dan isi contoh di bawah:

```env
# ────────────────────────────────────────────
# DATABASE
# ────────────────────────────────────────────
DATABASE_URL="postgresql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DB_NAME>?schema=public"

# ────────────────────────────────────────────
# SERVER
# ────────────────────────────────────────────
PORT=8000
CORS_ORIGIN="http://localhost:5173"

# Opsional. Isi "production" saat deploy:
# cookie hanya dikirim lewat HTTPS dan log ditulis sebagai JSON
# NODE_ENV="production"

# Opsional. Default "info", pilihan lain: debug, warn, error, silent
# LOG_LEVEL="info"

# ────────────────────────────────────────────
# JWT SECRETS
# Gunakan string random yang panjang & aman!
# ────────────────────────────────────────────
ACCESSTOKEN_SECRET="your-access-token-secret"
REFRESHTOKEN_SECRET="your-refresh-token-secret"

# ────────────────────────────────────────────
# CLOUDINARY (untuk upload avatar & receipt)
# Daftar di https://cloudinary.com
# ────────────────────────────────────────────
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET="your_api_secret"
CLOUDINARY_AVATAR_FOLDER="wealthyMe_app/avatar_profile_user"
CLOUDINARY_RECEIPT_FOLDER="wealthyMe_app/receipt_user"
```

> **⚠️ Penting:** Jangan pernah push file `.env` ke repository. Pastikan `.gitignore` sudah mengecualikannya.

---

## 🗄️ Migrasi Database

### Pasang Semua Migrasi (setelah clone atau pull)

```bash
npx prisma migrate deploy
npx prisma generate
```

`generate` wajib dijalankan setelah clone, karena folder `src/generated/prisma` tidak ikut di-commit.

> **⚠️ Punya database lama?** Migrasi `20260930102759_fixing_db_menjadi_design_lebih_baik` tidak memindahkan data lama dan akan gagal kalau tabel `account`, `category`, `profile`, atau `transaction` masih berisi data. Penjelasannya ada di [CHANGES.md](CHANGES.md).

### Buat Migrasi Baru (setelah mengubah `schema.prisma`)

```bash
npx prisma migrate dev
```

Perintah ini akan:
1. Membuat file migrasi baru (jika ada perubahan schema)
2. Menerapkan semua migrasi ke database

Setelah itu jalankan `npx prisma generate`, supaya tipe di kode ikut diperbarui.

### Generate Prisma Client (tanpa migrasi)

```bash
npx prisma generate
```

### Lihat Database di Browser (Prisma Studio)

```bash
npx prisma studio
```

### Reset Database (hati-hati — menghapus semua data!)

```bash
npx prisma migrate reset
```

---

## ▶️ Menjalankan Server

### Development Mode (dengan hot-reload)

```bash
npm run dev
```

Server akan berjalan di `http://localhost:8000`

### Build Production

```bash
npm run build
```

Output build ada di folder `dist/`.

> **⚠️ Belum bisa untuk production.** Hasil build belum bisa dijalankan dengan `node`, karena alias `@/` tidak diterjemahkan oleh `tsc`. Untuk sekarang perintah ini berguna untuk memeriksa error tipe.

---

## 📁 Struktur Folder

```
backend/
├── prisma/
│   ├── schema.prisma       # Definisi model database
│   └── migrations/         # File migrasi database
├── src/
│   ├── app.ts              # Setup Express (middleware global, BigInt ke JSON)
│   ├── server.ts           # Entry point server
│   ├── generated/          # Prisma Client auto-generated
│   ├── lib/
│   │   ├── prisma/         # Inisialisasi singleton Prisma Client
│   │   ├── types/          # Zod schema & TypeScript types
│   │   └── utils/          # Helper functions (response, error, jwt, currency, log, dll)
│   ├── middlewares/        # Middleware Express (auth, validasi, upload, error)
│   ├── modules/            # Fitur-fitur (auth, user, account, ...)
│   ├── routes/             # Router utama
│   └── seed/               # Contoh script seed (datanya masih kosong)
├── .env                    # Environment variables (jangan di-commit!)
├── nodemon.json            # Konfigurasi Nodemon
├── package.json
├── prisma.config.ts        # Konfigurasi Prisma (lokasi schema dan DATABASE_URL)
└── tsconfig.json
```

---

## 🔧 Scripts

| Script        | Perintah         | Keterangan                     |
| ------------- | ---------------- | ------------------------------ |
| `dev`         | `npm run dev`    | Jalankan server dengan nodemon |
| `build`       | `npm run build`  | Compile TypeScript ke JS       |

---

## 📌 Catatan

- Backend menggunakan **ES Modules** (`"type": "module"` di `package.json`)
- Import path menggunakan alias `@/` yang di-resolve ke `src/`
- Waktu disimpan sebagai **Unix Epoch dalam milidetik** (`BigInt`), bukan `DateTime`. Satu-satunya pengecualian adalah `birthDate`, yang memakai **detik**
- Uang disimpan dalam **satuan terkecil** (`BigInt`): IDR dalam rupiah utuh, sedangkan USD, SGD, dan EUR dalam sen. Jadi `$2.50` disimpan sebagai `250`
- Saldo akun **tidak disimpan**, tetapi dihitung dari saldo awal dan transaksi
- Prisma Client di-generate ke `src/generated/prisma` (custom output)
