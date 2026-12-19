# Modul 01 — Landing Page IM Japan

## Tujuan

Halaman utama (`/`) menyajikan nilai jual **Program Reguler / IM Japan LPK Saitama Magelang** agar calon siswa dan orang tua memahami kredibilitas lembaga, benefit program, kurikulum, biaya, persyaratan, serta langsung terdorong mengisi formulir pendaftaran (`/daftar`) tanpa hambatan login.

## Sumber Konten & Aset

- **Aset penghargaan Canva (`award-im-japan.webp`):** Diekspor dan dipotong bersih dari desain resmi Canva (*LPK Mitra IM Japan dan Kemnaker RI Terbaik Nomor 1 di Indonesia — Jakarta, 25 November 2026*).
- **Benefit, 6 pilar kurikulum & testimoni:** Mengacu pada referensi `spesialisimjapan.ptsaitama.com`.
- **Persyaratan Laki-laki & Perempuan, hak siswa, biaya & tahapan seleksi:** Mengacu pada dokumen resmi *Syarat dan Ketentuan (Terms and Conditions) Siswa LPK Saitama.pdf*.
- **Data dinamis live:** Nominal biaya pendaftaran dan nomor WhatsApp di seluruh tautan/FAB diambil otomatis dari `PaymentPresenter::forPublic()` (`Dashboard → Pembayaran`), serta tautan preview S&K diambil dari `TermsPresenter::activeForPublic()`.

## Struktur Bagian

1. **Hero:** Deret logo mitra resmi (PT Saitama, KP2MI, Kemnaker, IM Japan, LPK Saitama), badge penghargaan No. 1, headline Program Magang IM Japan, CTA **Isi Formulir Pendaftaran** (`/daftar`) & **Baca Syarat & Ketentuan** (`/syarat-dan-ketentuan`). Tidak ada tombol Login/Daftar akun di header publik.
2. **Penghargaan Nasional (`#penghargaan`):** Foto penghargaan + piala LPK Terbaik I Tahun 2026, statistik utama, dan nomor SK Disnakertrans `188.4/2691/24/2013`.
3. **Benefit Program IM Japan (`#benefit`):** Peluang penghasilan 2 digit, uang saku ¥100.000 & ¥80.000, tiket pesawat PP, DUM ¥500.000–¥900.000, Nenkin ±Rp 20–40 juta, asuransi & sertifikat IM Japan + disclaimer resmi.
4. **Fasilitas, Kurikulum & Transparansi Biaya (`#fasilitas`):** 6 pilar pelatihan (N4, Matematika, Fisik, Mental/FMD, Wawancara, Dokumen/Pra-MCU), hak siswa termasuk **gratis mengulang pendidikan hingga lolos seleksi**, jadwal Selasa–Sabtu, dan kartu rincian biaya (biaya pendaftaran dinamis + pendidikan Rp 9.000.000 dicicil 2× + asrama opsional Rp 400.000/4 bln).
5. **Persyaratan Peserta (`#persyaratan`):** Pendidikan minimal SMA/SMK/MA/Paket C (non-teknik dibantu BLK) serta tabel persyaratan Laki-laki (18–25 th, ≥160 cm, ≥50 kg) dan Perempuan (18,5–25 th, ≥152 cm, ≥40 kg) + tautan preview PDF S&K.
6. **Alur Pendaftaran & Tahapan IM Japan (`#alur`):** 4 langkah daftar online tanpa akun + 5 tahap perjalanan hingga bekerja di Jepang.
7. **Testimoni Alumni, Dokumentasi & Lokasi (`#alumni`):** 6 kutipan alumni, foto kegiatan peserta & tim, alamat lengkap, dan tautan Google Maps.
8. **FAQ (`#faq`) & Closing CTA:** Pertanyaan umum Program Reguler IM Japan, tombol WhatsApp dinamis, dan CTA penutup menuju `/daftar`.

## File Terkait

- Controller: `app/Http/Controllers/PublicPageController.php`
- Konten: `resources/js/content/landing.ts`
- Halaman: `resources/js/pages/landing/index.tsx`, `terms.tsx`, `privacy.tsx`
- Layout & komponen: `resources/js/layouts/public-layout.tsx`, `resources/js/components/landing/*`
- Open Graph: `public/og-image.jpg`, `resources/views/app.blade.php`, `config/lpk.php`
