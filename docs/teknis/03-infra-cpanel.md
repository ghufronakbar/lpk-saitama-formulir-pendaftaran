# Infrastruktur: Dev Lokal & Server cPanel

## Ringkasan Lingkungan

| Komponen | Development (Lokal) | Production (cPanel Baru) |
|---|---|---|
| URL | `http://localhost:8000` | `https://formulirpendaftaran.lpksaitama.my.id` |
| PHP | 8.4 (Homebrew / Herd) | 8.4 (cPanel MultiPHP) |
| Node.js | 20+ (build aset lokal) | **Tidak diperlukan** |
| Database | MySQL Docker (`lpk_formulir_pendaftaran`) | MySQL / MariaDB cPanel |
| Berkas Privat | `storage/app/private` lokal | `storage/app/private` di home cPanel |
| Email Reset Admin | `MAIL_MAILER=log` atau SMTP | SMTP (Gmail App Password / cPanel Mail) |
| Cron | Manual bila perlu | Cron cPanel harian (tanpa `schedule:run`) |

## Setup Development Lokal

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Pastikan database lpk_formulir_pendaftaran sudah ada di MySQL Docker
php artisan migrate --seed
# Opsional: 25 pendaftar contoh lokal
php artisan db:seed --class=DemoSeeder
composer run dev
```

Seeder standar (`php artisan db:seed`) menjalankan 4 seeder secara idempoten:
1. `Laravolt\Indonesia\Seeds\DatabaseSeeder` (data wilayah Indonesia ±84 ribu baris)
2. `AdminSeeder` (1 akun admin dari `ADMIN_*` di `.env`)
3. `PaymentSeeder` (pengaturan biaya Rp 250.000, kontak WA awal, dan 1 rekening Bank BRI placeholder)
4. `TermsSeeder` (menyalin PDF *Syarat dan Ketentuan Siswa LPK Saitama.pdf* dari `database/seeders/files/` ke `storage/app/private/terms/`)

## Setup Server cPanel Baru (`formulirpendaftaran.lpksaitama.my.id`)

### 1. Struktur Folder Aman (di Luar `public_html`)

```
/home/<cpuser>/
├── formulirpendaftaran/            ← root aplikasi Laravel (.env, app/, storage/, vendor/ …)
│   └── public/                     ← hanya folder ini yang disajikan ke web
└── public_html/
    └── formulirpendaftaran/
        └── public → /home/<cpuser>/formulirpendaftaran/public   ← DOCUMENT ROOT subdomain (symlink)
```

Letakkan kode dan `storage/` di luar `public_html` agar berkas pendaftar (`Pas Foto` dan `Bukti Transfer`) tidak pernah dapat diakses langsung lewat URL.

### 2. PHP & Ekstensi

Set subdomain ke **PHP 8.4** di cPanel MultiPHP Manager. Pastikan ekstensi berikut aktif: `bcmath`, `ctype`, `curl`, `dom`, `fileinfo`, `gd`, `intl`, `mbstring`, `openssl`, `pdo_mysql`, `tokenizer`, `xml`, `zip`. Disarankan `upload_max_filesize` minimal `16M` dan `post_max_size` minimal `32M` (karena formulir mengunggah 7 jenis berkas hingga 11 file dan admin mengunggah PDF template hingga 10 MB).

### 3. Database & SSL

- Buat database dan user MySQL di cPanel dengan charset `utf8mb4_unicode_ci`.
- Aktifkan AutoSSL + **Force HTTPS Redirect** karena `SESSION_SECURE_COOKIE=true`.

### 4. Cron Harian cPanel

Karena sebagian besar shared hosting mematikan `proc_open`, jangan memakai `schedule:run`. Panggil perintah artisan langsung pukul 02:00 (`0 2 * * *`):

```bash
cd ~/formulirpendaftaran && { /usr/local/bin/ea-php84 artisan app:prune-orphan-documents; /usr/local/bin/ea-php84 artisan auth:clear-resets; } >> storage/logs/cron.log 2>&1
```

### 5. Kapasitas Disk

Setiap pendaftar menyimpan 2 berkas (`photo` ~150–400 KB setelah kompresi JPEG, `payment_proof` ~200 KB–2 MB). Total perkiraan hanya **±0,5–2,5 MB per pendaftar** (1.000 pendaftar ≈ 0,5–2,5 GB).
