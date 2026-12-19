# Log Keputusan & Hal Terbuka

Dokumen ini mencatat keputusan arsitektur untuk aplikasi **Pendaftaran Program Reguler / IM Japan — LPK Saitama** (`formulirpendaftaran.lpksaitama.my.id`). Proyek ini berawal dari salinan kode proyek *Pelatihan Gratis* (`pelatihangratis.ptsaitama.com`), lalu dirancang ulang secara penuh agar sesuai kebutuhan pendaftaran reguler IM Japan.

## Keputusan

| No | Tanggal | Keputusan | Status | Alasan / catatan |
|---|---|---|---|---|
| K-01 | 2026-12-20 | Stack tetap **Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind 4** untuk cPanel PHP 8.4 (tanpa Node.js/SSR/queue worker di server) | Disepakati | Terbukti stabil di shared hosting cPanel. |
| K-02 | 2026-12-20 | Domain production baru: **`https://formulirpendaftaran.lpksaitama.my.id`** di akun cPanel terpisah | Disepakati | Proyek mandiri khusus Program Reguler / IM Japan. |
| K-03 | 2026-12-20 | **Tidak ada login/register untuk peserta.** Peserta langsung mengakses formulir `/daftar`. Login (`/login`) hanya untuk Admin guna mengelola `/dashboard/**` | Disepakati | Mengurangi hambatan pendaftar reguler. Fitur `Features::registration()` Fortify dimatikan dan tidak ada tautan Masuk/Daftar akun di landing page. |
| K-04 | 2026-12-20 | Modul proyek lama (**Referral**, **Jadwal & Tempat Seleksi**, dan **Popup Pengumuman**) **dihapus** | Disepakati | Dashboard fokus pada **Ringkasan**, **Pendaftar**, **Pembayaran (dinamis)**, dan **Syarat & Ketentuan (dinamis)**. |
| K-05 | 2026-12-20 | Isian formulir mengikuti 100% **`Form Pendaftaran Terbaru LPK Saitama PDF`** dalam **5 langkah** | Disepakati | Meliputi identitas, orang tua/wali, alamat berjenjang Laravolt, fisik & kebiasaan, 17 pertanyaan riwayat kesehatan (Ya/Tidak + catatan wajib jika Ya), riwayat pendidikan, minat/motivasi, pengalaman kerja, kontak darurat, S&K + pembayaran + berkas, dan periksa & kirim. |
| K-06 | 2026-12-20 | **Autosave draf lokal di `localStorage`** browser pendaftar | Disepakati | Karena tidak ada akun peserta, penyimpanan otomatis lokal mencegah kehilangan isian saat browser ter-refresh; otomatis dibersihkan setelah formulir terkirim. |
| K-07 | 2026-12-20 | Berkas unggahan wajib (7 jenis): **Pas Foto Soft File (Background Merah)** (JPG/PNG), **KTP Siswa**, **KK**, **Akta Kelahiran**, **Ijazah SD–Pendidikan Terakhir** (multi-file 1–5 foto/PDF), **KTP Orang Tua/Wali**, dan **Bukti Transfer** (maks. 5 MB/file). Foto cetak 3×4 & 2×3 (@3 lembar background merah) dan surat bermaterai dicantumkan sebagai checklist berkas fisik | Disepakati | Menyesuaikan persyaratan berkas pendaftaran terbaru LPK Saitama sambil tetap mudah diunggah dari HP. |
| K-08 | 2026-12-20 | **Kontak & rekening pembayaran dinamis** dikelola lewat `Dashboard → Pembayaran` (`payment_settings` + `payment_accounts`) | Disepakati | Admin bisa mengubah nominal biaya pendaftaran, instruksi bayar, nama & nomor WhatsApp konfirmasi (otomatis menyebar ke landing page, formulir, dan halaman sukses), serta menambah/mengedit/menonaktifkan/menghapus beberapa rekening bank. |
| K-09 | 2026-12-20 | Seed awal rekening Bank BRI a.n. PT Saitama Juara Mendunia memakai **placeholder aman** (bukan angka rekening palsu) dengan peringatan di dashboard admin | Usulan | Mencegah calon siswa mentransfer ke nomor rekening fiktif sebelum admin memasukkan nomor rekening resmi. |
| K-10 | 2026-12-20 | **Dokumen template PDF dinamis** (`terms_documents` dengan kolom `kind`): mencakup **Syarat & Ketentuan Siswa** (`syarat-dan-ketentuan-lpk-saitama.pdf`) dan **Surat Pernyataan Siswa Baru** (`5. SURAT PERNYATAAN SISWA BARU.pdf` dari Google Drive LPK) | Disepakati | Keduanya memiliki preview PDF inline & tombol unduh di formulir dan `/syarat-dan-ketentuan`, serta dapat diperbarui admin kapan saja beserta riwayat versi. |
| K-11 | 2026-12-20 | Landing page menampilkan target peserta **Laki-laki (18–25 th, ≥160 cm, ≥50 kg) & Perempuan (18,5–25 th, ≥152 cm, ≥40 kg)**, benefit IM Japan, dan penghargaan **LPK Terbaik No. 1 di Indonesia (25 Nov 2026)** dari Canva | Disepakati | Menggabungkan materi resmi PDF S&K, referensi `spesialisimjapan.ptsaitama.com`, dan aset Canva penghargaan LPK Saitama (dipotong bersih tanpa logo sekolah lain). |
| K-12 | 2026-12-20 | Nomor pendaftaran memakai format **`IMJ-XXXXXXXX`** (8 karakter akhir ULID) dan halaman konfirmasi `/daftar/sukses/{ulid}` dilindungi sesi browser pendaftar | Usulan | Mencegah orang lain menebak URL konfirmasi dan melihat data pendaftar lain, sekaligus menghindari bocornya total pendaftar. |
| K-13 | 2026-12-20 | Status verifikasi admin: `submitted` (Menunggu Verifikasi), `in_review` (Sedang Diproses), `accepted` (Diterima), `rejected` (Tidak Lolos) | Disepakati | Tidak ada status `draft` (karena form langsung dikirim) maupun `selection` (menu seleksi dihapus). |
| K-14 | 2026-12-20 | Anti-spam form publik: rate limit `POST /daftar` (10 req/menit/IP) + honeypot field `website` | Usulan | Mengurangi spam otomatis tanpa mengganggu pengalaman pengguna dengan CAPTCHA yang berat di HP. |
| K-15 | 2026-12-20 | **Tidak ada staging**: uji tuntas di lokal dulu, lalu naik ke production. Data production adalah data asli dan migrasi yang berpotensi bentrok wajib ditanyakan dulu | Disepakati | Aturan kerja baku dari pemilik proyek (`AGENTS.md`). |
| K-16 | 2026-12-20 | **Pengaturan Angkatan oleh admin (`batches`)**: admin bisa membuka 1 atau beberapa angkatan sekaligus (1 aktif → otomatis terpilih di form; >1 aktif → peserta memilih di Langkah 1; 0 aktif → form menampilkan info tutup). Angkatan yang sudah punya pendaftar hanya bisa ditutup, tidak bisa dihapus | Disepakati | Memungkinkan pembukaan beberapa gelombang/angkatan sekaligus dan filtering/export pendaftar per angkatan. |

## Hal Terbuka Sebelum Go-Live

| No | Hal yang perlu dilengkapi | Tempat pengaturan |
|---|---|---|
| T-01 | **Nomor rekening resmi Bank BRI** (dan rekening lain bila ada) a.n. PT Saitama Juara Mendunia | `Dashboard → Pembayaran` setelah deploy pertama |
| T-02 | **Nomor WhatsApp resmi** Admin Pembayaran / Konsultasi IM Japan | `Dashboard → Pembayaran` (default awal `085702405405`) |
| T-03 | **Detail SSH & cPanel baru** untuk domain `formulirpendaftaran.lpksaitama.my.id` (host, user, port SSH, path PHP, nama database) | `~/.ssh/config`, `.env` di server, dan variabel `deploy.sh` |
| T-04 | **Konfigurasi SMTP** untuk fitur lupa kata sandi admin | `.env` di server production |
