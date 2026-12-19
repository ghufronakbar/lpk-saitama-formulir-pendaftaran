# Panduan Deploy

Cara menaikkan perubahan ke **`https://formulirpendaftaran.lpksaitama.my.id`**.

> **Tidak ada staging.** Perubahan diuji tuntas di lokal dulu, lalu naik ke production. Data di production adalah **data asli** pendaftar.

## Ringkasan

1. Kerjakan dan uji di lokal (`composer test`, `npm run check`, `npm run types:check`, dan uji migrasi di MySQL lokal).
2. Jika ada migrasi baru yang berpotensi bentrok dengan data production, **tanyakan dahulu ke pemilik proyek** sebelum deploy.
3. Commit perubahan ke git.
4. Jalankan `./deploy.sh`.
5. Verifikasi situs (`/up`, `/`, `/daftar`, `/syarat-dan-ketentuan`, `/login`) dan cek log server.

## Pengujian Lokal Sebelum Deploy

```bash
php artisan test
vendor/bin/pint --test
vendor/bin/phpstan analyse --memory-limit=1G
npm run check && npm run types:check && npm run build
```

## Deploy dengan `./deploy.sh`

Default target di `deploy.sh`:
- `DEPLOY_SSH_HOST=lpksaitama`
- `DEPLOY_PATH=formulirpendaftaran`
- `DEPLOY_URL=https://formulirpendaftaran.lpksaitama.my.id`
- `DEPLOY_PHP=/usr/local/bin/ea-php84`

Semua nilai di atas dapat dioverride lewat environment variable jika konfigurasi cPanel berbeda.

| Opsi | Fungsi |
|---|---|
| `./deploy.sh --dry-run` | Build dan kemas arsip lokal saja tanpa menyentuh server |
| `./deploy.sh --yes` | Deploy tanpa konfirmasi interaktif |
| `./deploy.sh --seed` | **Hanya untuk pemasangan pertama di server baru** (mengisi wilayah Indonesia, akun admin, pengaturan pembayaran awal, dan PDF S&K bawaan) |

Yang tidak pernah ditimpa saat deploy: `.env`, `storage/` (berkas pendaftar, PDF S&K, log), dan file bawaan cPanel di `public/`.

## Pemasangan Pertama di Server Baru

1. Siapkan subdomain, symlink document root, PHP 8.4, database, SSL, dan akses SSH sesuai [03-infra-cpanel.md](03-infra-cpanel.md).
2. Jalankan `./deploy.sh` — script akan membuat `.env` dari `.env.production.example` lalu berhenti dengan daftar variabel `ISI_DI_SERVER`.
3. Isi `.env` di server (`ssh -t lpksaitama nano formulirpendaftaran/.env`).
4. Jalankan `./deploy.sh --seed`.
5. Login ke `https://formulirpendaftaran.lpksaitama.my.id/login` dan lengkapi nomor rekening resmi di **Dashboard → Pembayaran**.

## Aturan Migrasi Aman di Production

- **Dilarang di production:** `migrate:fresh`, `migrate:refresh`, `migrate:reset`, `db:wipe`, `DemoSeeder`, dan `./deploy.sh --seed` setelah server sudah berisi data asli.
- Jika kolom baru/lama akan diubah menjadi wajib (`NOT NULL`), unik, berganti tipe, atau dihapus, hitung jumlah baris terdampak dulu dan konfirmasi strategi backfill ke pemilik proyek sebelum dieksekusi.
- Selalu lakukan backup `mysqldump` sebelum migrasi besar:

```bash
ssh lpksaitama 'set -o pipefail; umask 077; mkdir -p ~/backups/db; F=~/backups/db/$(date +%F_%H%M).sql.gz; DB=$(sed -n "s/^DB_DATABASE=\(.*\)$/\1/p" ~/formulirpendaftaran/.env); USER=$(sed -n "s/^DB_USERNAME=\(.*\)$/\1/p" ~/formulirpendaftaran/.env); export MYSQL_PWD=$(sed -n "s/^DB_PASSWORD=\"\(.*\)\"$/\1/p" ~/formulirpendaftaran/.env); mysqldump --single-transaction --no-tablespaces -u "$USER" "$DB" | gzip > "$F" && ls -lh "$F"'
```
