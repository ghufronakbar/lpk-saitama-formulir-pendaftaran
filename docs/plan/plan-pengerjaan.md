# Rencana & Status Pengerjaan

Proyek: **Formulir Pendaftaran Program Reguler / IM Japan — LPK Saitama** (`formulirpendaftaran.lpksaitama.my.id`).

## Tahapan Pengerjaan (Lokal)

| Fase | Ruang Lingkup | Status |
|---|---|---|
| Fase 1 | Pembersihan modul proyek lama (login/register peserta, referral, seleksi, pengumuman) & penyesuaian konfigurasi domain baru | Selesai |
| Fase 2 | Aset visual (crop penghargaan Canva LPK Terbaik No. 1, Open Graph baru, salinan PDF S&K bawaan) | Selesai |
| Fase 3 | Skema database baru (`applications`, `application_documents`, `application_status_logs`, `payment_settings`, `payment_accounts`, `terms_documents`), model, factory, dan seeder | Selesai |
| Fase 4 | Backend formulir pendaftaran publik (tanpa login), normalisasi & validasi 17 pertanyaan kesehatan, penyimpanan berkas aman, serta penyajian PDF S&K dinamis | Selesai |
| Fase 5 | Backend dashboard admin (Ringkasan, Pendaftar, Pembayaran dinamis, S&K dinamis, dan Export Excel lengkap) | Selesai |
| Fase 6 | Landing page IM Japan, halaman preview S&K, Kebijakan Privasi, UI formulir 5 langkah (dengan autosave lokal), halaman konfirmasi sukses, dan seluruh UI dashboard admin | Selesai |
| Fase 7 | Pembaruan menyeluruh dokumentasi & `deploy.sh` | Selesai |
| Fase 8 | Tes otomatis Pest, PHPStan Level 7, Laravel Pint, `npm run check`, `tsc --noEmit`, `npm run build`, dan uji migrasi + seeder di MySQL lokal | Selesai |

## Checklist Sebelum Deploy Pertama ke cPanel Baru

- [ ] Siapkan subdomain `formulirpendaftaran.lpksaitama.my.id` di cPanel (document root diarahkan ke symlink `~/formulirpendaftaran/public`) dan aktifkan AutoSSL + Force HTTPS.
- [ ] Buat database & user MySQL/MariaDB di cPanel dengan charset `utf8mb4_unicode_ci`.
- [ ] Daftarkan SSH key dan alias host `lpksaitama` di `~/.ssh/config`.
- [ ] Inisialisasi repository git (bila belum) lalu jalankan `./deploy.sh` pertama kali untuk membuat `.env` di server.
- [ ] Lengkapi `.env` di server (`DB_*`, `MAIL_*`, `ADMIN_*`), lalu jalankan `./deploy.sh --seed` (mengisi data wilayah Indonesia, akun admin, pengaturan pembayaran awal, dan PDF Syarat & Ketentuan bawaan).
- [ ] Login ke `https://formulirpendaftaran.lpksaitama.my.id/login` dan lengkapi **nomor rekening resmi Bank BRI** serta **nomor WhatsApp aktif** di menu `Dashboard → Pembayaran`.
- [ ] Pasang cron harian di cPanel untuk membersihkan berkas yatim (`app:prune-orphan-documents`) dan token reset password (`auth:clear-resets`).
