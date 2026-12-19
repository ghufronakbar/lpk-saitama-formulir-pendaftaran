# Pendaftaran Program Reguler / IM Japan — LPK Saitama

Website pendaftaran online resmi **Program Reguler / IM Japan** di **LPK Saitama Magelang** (PT Saitama Juara Mendunia).

## Ringkasan Teknis

- **Domain production:** `https://formulirpendaftaran.lpksaitama.my.id`
- **Infrastruktur:** cPanel shared hosting (server terpisah dari `pelatihangratis.ptsaitama.com`), PHP 8.4, MariaDB/MySQL
- **Database lokal:** MySQL Docker (`lpk_formulir_pendaftaran`)
- **Stack:** Laravel 13 + Inertia.js v3 + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui
- **Penyimpanan berkas:** Disk lokal cPanel di direktori privat `storage/app/private/` (tanpa S3)

## Garis Besar Alur & Fitur

### 1. Halaman Publik (Tanpa Login / Sign In Peserta)

- **`/` — Landing Page Program Reguler / IM Japan**
  - Menampilkan prestasi nasional **LPK Mitra IM Japan & Kemnaker RI Terbaik No. 1 di Indonesia (25 November 2026)** (aset dari Canva resmi LPK).
  - Benefit Program IM Japan (peluang penghasilan 2 digit, uang saku ¥100.000 + ¥80.000, tiket pesawat PP, DUM ¥500.000–¥900.000, Nenkin ±Rp 20–40 juta, asuransi & sertifikat resmi).
  - Kurikulum pembinaan, hak siswa (**gratis mengulang pendidikan hingga lolos seleksi IM Japan**), dan transparansi biaya (nominal biaya pendaftaran dibaca dinamis dari database).
  - Persyaratan calon siswa **Laki-laki (18–25 th, ≥160 cm, ≥50 kg)** dan **Perempuan (18,5–25 th, ≥152 cm, ≥40 kg)** sesuai dokumen Syarat & Ketentuan.
  - Alur pendaftaran, tahapan seleksi IM Japan, testimoni alumni, dokumentasi kegiatan, lokasi Google Maps, FAQ, dan kontak WhatsApp dinamis.
- **`/daftar` — Formulir Pendaftaran Online (5 Langkah, Tanpa Akun)**
  - Mengacu 100% pada **Form Pendaftaran Terbaru LPK Saitama** ditambah pembayaran & persetujuan S&K:
    1. **Angkatan, Data Pribadi & Orang Tua:** pilihan angkatan aktif yang diatur admin (otomatis terpilih jika hanya 1 dibuka), nama lengkap, no. HP/WA, email aktif, tempat & tanggal lahir (usia otomatis), jenis kelamin, menikah, agama, golongan darah (opsional), media sosial, alamat berjenjang (Laravolt Indonesia) + detail jalan/RT/RW, serta nama/no. telp/pekerjaan orang tua/wali.
    2. **Fisik & Kesehatan:** tinggi, berat, lingkar pinggang, penglihatan, tangan dominan, alkohol, merokok, serta **17 pertanyaan riwayat kesehatan & kesamaptaan** (Ya/Tidak + keterangan wajib jika Ya).
    3. **Pendidikan, Minat & Kontak Darurat:** tabel dinamis riwayat pendidikan, hobi, riwayat kunjungan ke Jepang/visa, alasan/motivasi ikut IM Japan, tabel dinamis pengalaman kerja (opsional), serta tabel dinamis keluarga/kerabat kontak darurat selain orang tua/wali.
    4. **Berkas, Template Resmi & Pembayaran:**
       - **Preview file PDF Syarat & Ketentuan dinamis** (bawaan awal: *Syarat dan Ketentuan Siswa LPK Saitama.pdf*) + checkbox persetujuan wajib.
       - **Preview & unduh template Surat Pernyataan Siswa Baru dinamis** (bawaan awal: *5. SURAT PERNYATAAN SISWA BARU.pdf* dari Google Drive LPK) + tautan folder Google Drive dokumen pelengkap.
       - **Informasi & kontak pembayaran dinamis** (nominal biaya pendaftaran, daftar rekening aktif dengan tombol salin, instruksi bayar, dan tombol WhatsApp konfirmasi).
       - **Upload 7 berkas wajib:** **Pas Foto Soft File (Background Merah)** (JPG/PNG), **KTP Siswa**, **Kartu Keluarga (KK)**, **Akta Kelahiran**, **Ijazah SD s.d. Pendidikan Terakhir** (mendukung 1–5 file foto/PDF), **KTP Orang Tua/Wali**, dan **Bukti Transfer Pendaftaran**.
       - **Checklist berkas fisik** untuk dibawa saat daftar ulang (fotokopi berkas, foto cetak 3×4 & 2×3 background merah @3 lembar, serta surat pernyataan & S&K bermaterai).
    5. **Periksa & Kirim:** ringkasan lengkap + pernyataan resmi kebenaran data.
  - **Autosave lokal (`localStorage`):** progres tersimpan otomatis di browser perangkat pendaftar agar tidak hilang saat refresh.
  - Setelah terkirim, tampil halaman konfirmasi `/daftar/sukses/{ulid}` berisi **Nomor Pendaftaran (`IMJ-XXXXXXXX`)** dan tombol konfirmasi langsung ke WhatsApp Admin Pembayaran.
- **`/syarat-dan-ketentuan`** — Halaman publik preview penuh file PDF Syarat & Ketentuan dinamis beserta tombol unduh.
- **`/kebijakan-privasi`** — Kebijakan pelindungan data pribadi (UU PDP).

### 2. Panel Admin (`/login` & `/dashboard/**`)

Hanya pengelola (admin) yang memiliki akun dan login di `/login` (tidak ada rute `/register` publik).

- **`/dashboard`** — Ringkasan jumlah pendaftar per status, peringatan cepat jika nomor rekening masih placeholder / S&K belum aktif, grafik pendaftaran 30 hari terakhir, komposisi jenis kelamin & provinsi teratas, dan 5 pendaftar terbaru.
- **`/dashboard/pendaftar`** — Daftar pendaftar, pencarian (nama, no. pendaftaran, HP, email), filter angkatan/status/jenis kelamin/rentang tanggal, detail lengkap + highlight catatan medis + galeri 7 berkas (termasuk multi-file ijazah) + tombol Cetak Formulir + ubah status + hapus permanen + **Export Excel (`.xlsx`)**.
- **`/dashboard/angkatan`** — Manajemen angkatan pendaftaran (tambah, edit, buka/tutup pendaftaran, lihat jumlah pendaftar per angkatan).
- **`/dashboard/pembayaran`** — Pengelolaan dinamis biaya pendaftaran, instruksi pembayaran, kontak WhatsApp pembayaran/admin, template pesan WA, serta tambah/edit/aktifkan/hapus daftar rekening bank.
- **`/dashboard/syarat-ketentuan`** — Pengelolaan dinamis dokumen PDF resmi (**Syarat & Ketentuan Siswa** dan **Surat Pernyataan Siswa Baru**): unggah versi baru, preview inline PDF aktif, riwayat versi, aktifkan ulang versi lama, dan hapus arsip.
