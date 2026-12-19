# Dokumentasi — Formulir Pendaftaran IM Japan LPK Saitama

Peta dokumentasi untuk proyek **`formulirpendaftaran.lpksaitama.my.id`** (Program Reguler / IM Japan, LPK Saitama Magelang).

## Ringkasan & Keputusan

- [Overview.md](../Overview.md) — Ringkasan ruang lingkup, fitur, dan stack proyek.
- [00-keputusan.md](00-keputusan.md) — Log keputusan arsitektur dan daftar hal yang perlu dikonfirmasi sebelum go-live.
- [non-teknis/ringkasan-stakeholder.md](non-teknis/ringkasan-stakeholder.md) — Penjelasan singkat tanpa istilah teknis untuk tim manajemen & operasional LPK Saitama.
- [plan/plan-pengerjaan.md](plan/plan-pengerjaan.md) — Status penyelesaian dan checklist pra-launch ke cPanel baru.

## Dokumentasi Teknis

- [teknis/01-overview.md](teknis/01-overview.md) — Arsitektur Laravel 13 + Inertia React dan peta route.
- [teknis/02-database.md](teknis/02-database.md) — Skema database (`applications`, `application_documents`, `application_status_logs`, `payment_settings`, `payment_accounts`, `terms_documents`, `users`, dan wilayah Laravolt).
- [teknis/03-infra-cpanel.md](teknis/03-infra-cpanel.md) — Setup lokal (MySQL Docker) dan server cPanel `formulirpendaftaran.lpksaitama.my.id`.
- [teknis/04-keamanan.md](teknis/04-keamanan.md) — Keamanan berkas privat, anti-spam form publik, proteksi halaman sukses, dan UU PDP.
- [teknis/05-deploy.md](teknis/05-deploy.md) — Panduan deploy via `deploy.sh`, aturan migrasi aman, dan backup.

### Per Modul

1. [teknis/modul/01-landing.md](teknis/modul/01-landing.md) — Landing page IM Japan, aset penghargaan Canva, dan SEO/Open Graph.
2. [teknis/modul/02-auth.md](teknis/modul/02-auth.md) — Autentikasi khusus admin (tanpa login/register peserta).
3. [teknis/modul/03-formulir.md](teknis/modul/03-formulir.md) — Formulir pendaftaran 5 langkah, 17 pertanyaan kesehatan, autosave lokal, dan halaman konfirmasi.
4. [teknis/modul/04-berkas.md](teknis/modul/04-berkas.md) — Upload, kompresi, sanitasi, dan penyajian Pas Foto & Bukti Transfer.
5. [teknis/modul/05-dashboard-admin.md](teknis/modul/05-dashboard-admin.md) — Ringkasan dashboard, manajemen pendaftar, cetak formulir, dan Export Excel.
6. [teknis/modul/06-pembayaran.md](teknis/modul/06-pembayaran.md) — Kontak pembayaran, nominal biaya, instruksi, dan daftar rekening dinamis.
7. [teknis/modul/07-syarat-ketentuan.md](teknis/modul/07-syarat-ketentuan.md) — Preview file PDF dinamis (Syarat & Ketentuan + Surat Pernyataan Siswa Baru) beserta riwayat versi.
8. [teknis/modul/08-angkatan.md](teknis/modul/08-angkatan.md) — Pengelolaan angkatan pendaftaran dinamis oleh admin.

## Riset Pendukung

- [riset/01-cpanel-laravel-inertia.md](riset/01-cpanel-laravel-inertia.md) — Menjalankan Laravel + Inertia React di shared hosting cPanel tanpa Node.js.
- [riset/02-export-excel.md](riset/02-export-excel.md) — Strategi Export Excel (`maatwebsite/excel`) & pencegahan formula injection.
- [riset/03-keamanan-berkas-dan-pdp.md](riset/03-keamanan-berkas-dan-pdp.md) — Sanitasi gambar/PDF dan kepatuhan UU PDP.
- [riset/04-normalisasi-validasi-data.md](riset/04-normalisasi-validasi-data.md) — Normalisasi nomor HP Indonesia (`08…`), email, dan teks.
- [riset/05-profil-lpk-saitama.md](riset/05-profil-lpk-saitama.md) — Referensi identitas dan profil LPK Saitama.
- [riset/06-data-wilayah.md](riset/06-data-wilayah.md) — Data wilayah Indonesia Laravolt untuk dropdown alamat.
