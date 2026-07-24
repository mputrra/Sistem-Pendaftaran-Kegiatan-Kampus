# Sistem Pendaftaran Kegiatan Kampus

Aplikasi web untuk mengelola kegiatan kampus dan peserta kegiatan. Dibangun sebagai Tugas UAS Pemrograman Web Dinamis - IF23H.

**Nama**: Abdullah Maulana Putra  
**Kelas**: IF23H  
**Mata Kuliah**: Pemrograman Web Dinamis  
**Dosen**: Dody Haryadi S.T., M.T.I.

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Backend | Express.js + TypeScript |
| Frontend | Next.js + TypeScript |
| Database | MySQL |
| DB Driver | mysql2 (raw SQL, tanpa ORM) |
| Authentication | JWT + bcrypt |
| File Upload | Multer |
| Styling | Tailwind CSS |

---

## Struktur Folder

```
Project_UAS_Webdim/
├── backend/
│   ├── src/
│   │   ├── config/          # Konfigurasi database & upload
│   │   ├── controllers/     # Logic handler untuk setiap endpoint
│   │   ├── middlewares/      # Auth & role middleware
│   │   ├── routes/           # Definisi routing API
│   │   └── index.ts          # Entry point Express server
│   ├── uploads/              # Folder penyimpanan file poster
│   ├── .env                  # Environment variables (jangan commit)
│   ├── .env.example          # Template environment variables
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/              # Halaman Next.js (App Router)
│   │   │   ├── dashboard/    # Halaman dashboard
│   │   │   ├── kegiatan/     # CRUD kegiatan + peserta
│   │   │   ├── jenis-kegiatan/ # CRUD jenis kegiatan
│   │   │   ├── users/        # Manajemen user (admin)
│   │   │   ├── login/        # Halaman login
│   │   │   ├── register/     # Halaman registrasi
│   │   │   └── reset-password/ # Halaman reset password
│   │   ├── components/       # Komponen reusable (Navbar, Form)
│   │   ├── hooks/            # Custom hooks (useAuth)
│   │   └── lib/              # API helper (fetch wrapper)
│   ├── .env.local            # Frontend environment variables
│   ├── package.json
│   └── tsconfig.json
├── database.sql              # SQL untuk membuat database + sample data
├── README.md                 # File ini
└── .gitignore
```

---

## Cara Instalasi & Menjalankan

### Prasyarat
- Node.js >= 18
- MySQL >= 8.0
- npm

### 1. Setup Database

```bash
# Masuk ke MySQL
mysql -u root -p

# Jalankan file SQL
source /path/to/Project_UAS_Webdim/database.sql
```

Atau import file `database.sql` melalui phpMyAdmin/HeidiSQL.

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Salin dan sesuaikan file environment
cp .env.example .env
# Edit .env sesuai konfigurasi MySQL lokal Anda:
# PORT=3000
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=(password MySQL Anda)
# DB_NAME=pendaftaran_kegiatan
# JWT_SECRET=(string acak panjang)

# Jalankan backend (development mode)
npm run dev
```

Backend berjalan di **http://localhost:3000**

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# File .env.local sudah tersedia dengan default:
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Jalankan frontend (development mode)
npm run dev
```

Frontend berjalan di **http://localhost:3001**

---

## Akun Demo

Semua akun menggunakan password: **`password123`**

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | password123 |
| Operator | operator@demo.com | password123 |
| Viewer | viewer@demo.com | password123 |

---

## Aturan Role

| Role | Hak Akses |
|------|-----------|
| **Admin** | CRUD kegiatan, jenis kegiatan, peserta, user, reset password, dan hapus data |
| **Operator** | Tambah dan edit kegiatan/peserta. Tidak boleh mengelola user |
| **Viewer** | Hanya melihat kegiatan dan peserta |

---

## Daftar Endpoint API

### Authentication
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/register` | Registrasi user baru (default role: viewer) |
| POST | `/api/auth/login` | Login dan mendapatkan JWT token |
| GET | `/api/auth/me` | Mendapatkan data user yang sedang login |
| POST | `/api/auth/logout` | Logout (menghapus token di client) |
| POST | `/api/auth/reset-password` | Konfirmasi reset password dengan token |

### Dashboard
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/dashboard/stats` | Statistik dashboard (total kegiatan, peserta, user) |

### Kegiatan
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/kegiatan?search=&jenis_kegiatan_id=&status=&page=&limit=` | Daftar kegiatan dengan search, filter, pagination |
| GET | `/api/kegiatan/:id` | Detail kegiatan berdasarkan ID |
| POST | `/api/kegiatan` | Tambah kegiatan baru (admin/operator) |
| PUT | `/api/kegiatan/:id` | Update kegiatan (admin/operator) |
| DELETE | `/api/kegiatan/:id` | Hapus kegiatan (admin only) |
| POST | `/api/kegiatan/:id/upload` | Upload poster kegiatan (admin/operator) |

### Jenis Kegiatan
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/jenis-kegiatan` | Daftar semua jenis kegiatan |
| GET | `/api/jenis-kegiatan/:id` | Detail jenis kegiatan |
| POST | `/api/jenis-kegiatan` | Tambah jenis kegiatan (admin/operator) |
| PUT | `/api/jenis-kegiatan/:id` | Update jenis kegiatan (admin/operator) |
| DELETE | `/api/jenis-kegiatan/:id` | Hapus jenis kegiatan (admin only) |

### Peserta
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/peserta?kegiatan_id=` | Daftar peserta (filter by kegiatan) |
| GET | `/api/peserta/:id` | Detail peserta |
| POST | `/api/peserta` | Tambah peserta (admin/operator) |
| PUT | `/api/peserta/:id` | Update peserta (admin/operator) |
| DELETE | `/api/peserta/:id` | Hapus peserta (admin only) |

### User Management (Admin Only)
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/users` | Daftar semua user |
| GET | `/api/users/:id` | Detail user |
| POST | `/api/users` | Tambah user baru |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Hapus user |
| POST | `/api/users/:id/reset-password` | Generate token reset password |

---

## Keamanan

- Password di-hash menggunakan **bcrypt** (salt rounds: 10)
- JWT Secret disimpan di file `.env`
- Semua query SQL menggunakan **prepared statement** (placeholder `?`)
- File upload dibatasi: hanya `.jpg`, `.jpeg`, `.png`, `.webp` dengan ukuran maksimal **2 MB**
- Endpoint CRUD dilindungi oleh `authMiddleware` (JWT verification)
- Endpoint sensitif dilindungi oleh `roleMiddleware` (role-based access)
- Error database tidak ditampilkan mentah ke user (di-catch dan diberikan pesan generik)

---

## Struktur Database

### Tabel `jenis_kegiatan`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | INT AUTO_INCREMENT | Primary Key |
| nama_jenis | VARCHAR(255) | Nama jenis kegiatan |

### Tabel `kegiatan`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | INT AUTO_INCREMENT | Primary Key |
| judul | VARCHAR(255) | Judul kegiatan |
| jenis_kegiatan_id | INT | FK → jenis_kegiatan(id) |
| tanggal | DATE | Tanggal pelaksanaan |
| lokasi | VARCHAR(255) | Lokasi kegiatan |
| status | ENUM | draft/berjalan/selesai/dibatalkan |
| poster | VARCHAR(255) | Nama file poster |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diperbarui |

### Tabel `peserta`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | INT AUTO_INCREMENT | Primary Key |
| kegiatan_id | INT | FK → kegiatan(id) |
| nama | VARCHAR(255) | Nama peserta |
| email | VARCHAR(255) | Email peserta |
| no_hp | VARCHAR(50) | Nomor HP peserta |
| created_at | TIMESTAMP | Waktu didaftarkan |

### Tabel `users`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | INT AUTO_INCREMENT | Primary Key |
| nama | VARCHAR(255) | Nama lengkap |
| email | VARCHAR(255) UNIQUE | Email login |
| password | VARCHAR(255) | Password (bcrypt hash) |
| role | ENUM | admin/operator/viewer |
| reset_token | VARCHAR(255) | Token reset password |
| reset_token_expired_at | DATETIME | Masa berlaku token |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diperbarui |
