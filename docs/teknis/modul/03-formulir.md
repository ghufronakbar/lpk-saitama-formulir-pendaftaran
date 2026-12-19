# Modul 03 — Formulir Pendaftaran IM Japan (5 Langkah)

## Ruang Lingkup

Mengimplementasikan **Form Pendaftaran Terbaru LPK Saitama** secara digital tanpa login peserta di `/daftar` (rute lama `/form` dialihkan 301 ke `/daftar`), dilengkapi preview PDF Syarat & Ketentuan dinamis, informasi rekening & kontak pembayaran dinamis, serta upload Pas Foto & Bukti Transfer.

## Struktur 5 Langkah

1. **Data Pribadi & Orang Tua (`step-personal.tsx`):**
   - Nama lengkap, No. HP/WA (normalisasi `08…`), Email aktif (lowercase), Tempat & Tanggal Lahir (3 dropdown + hitung usia otomatis), Jenis Kelamin, Status Menikah, Agama, Golongan Darah (opsional), Media Sosial.
   - Alamat berjenjang via combobox cari wilayah Indonesia (`/wilayah/{code?}`) + detail jalan/dusun/RT/RW.
   - Nama, No. Telp, dan Pekerjaan Orang Tua/Wali.
2. **Fisik & Riwayat Kesehatan (`step-health.tsx`):**
   - Tinggi badan (cm), Berat badan (kg), Lingkar pinggang (cm), Penglihatan, Tangan dominan, Minum alkohol, Merokok.
   - **17 pertanyaan Ya/Tidak** (dikelompokkan 4 kategori) sesuai formulir PDF; memilih **Ya** mewajibkan kolom penjelasan (`required_if`).
3. **Pendidikan, Minat & Kontak Darurat (`step-background.tsx`):**
   - Tabel dinamis Riwayat Pendidikan (min. 1 baris, maks. 10).
   - Hobi, Riwayat kunjungan/tinggal di Jepang & jenis visa (opsional), Alasan/motivasi ikut IM Japan.
   - Tabel dinamis Pengalaman Kerja (opsional, maks. 10).
   - Tabel dinamis Keluarga/Kerabat Kontak Darurat selain Orang Tua/Wali (min. 1, maks. 5).
4. **Syarat & Ketentuan + Pembayaran & Berkas (`step-payment-terms.tsx`):**
   - Preview file PDF Syarat & Ketentuan dinamis (`TermsPdfPreview`) + checkbox persetujuan wajib.
   - Kartu biaya pendaftaran & daftar rekening aktif dinamis (dengan tombol **Salin No. Rekening**), instruksi transfer, serta kartu tombol WhatsApp Admin Pembayaran.
   - Upload wajib **Pas Foto 2x3 (Latar Putih)** & **Bukti Transfer Pendaftaran**.
5. **Periksa & Kirim (`step-review.tsx`):**
   - Ringkasan lengkap semua langkah dengan tombol "Ubah" untuk melompat cepat.
   - Pernyataan kebenaran data resmi + checkbox persetujuan + kirim `multipart/form-data`.

## Autosave Lokal & Halaman Konfirmasi

- Seluruh input teks/pilihan/tabel otomatis disimpan ke `localStorage` (`lpk-saitama-imjapan-registration-draft-v1`) setiap perubahan (debounce 450 ms) agar pendaftar tidak mengulang dari awal bila browser ter-refresh.
- Jika server mengembalikan error validasi, formulir otomatis melompat ke langkah pertama yang memiliki error.
- Setelah submit berhasil, draf lokal dihapus dan pendaftar diarahkan ke `/daftar/sukses/{ulid}` (hanya bisa diakses oleh sesi browser yang mengirim) yang menampilkan **Nomor Pendaftaran (`IMJ-XXXXXXXX`)**, tombol salin, tombol konfirmasi langsung ke WhatsApp Admin Pembayaran, serta tombol unduh salinan PDF S&K.

## File Terkait

- Controller & Request: `app/Http/Controllers/Registration/RegistrationController.php`, `RegionController.php`, `app/Http/Requests/StoreApplicationRequest.php`
- Support: `app/Support/ApplicationInput.php`, `app/Support/ApplicationRules.php`, `app/Support/Region.php`
- Frontend: `resources/js/pages/form/index.tsx`, `success.tsx`, `resources/js/components/form/*`, `resources/js/lib/registration-form.ts`
