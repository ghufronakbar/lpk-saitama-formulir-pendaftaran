# Ringkasan untuk Stakeholder — LPK Saitama

Dokumen ini menjelaskan website pendaftaran online **Program Reguler / IM Japan LPK Saitama** (`formulirpendaftaran.lpksaitama.my.id`) secara ringkas tanpa istilah teknis.

## Tujuan Website

Mempermudah calon siswa dari seluruh Indonesia untuk memahami Program Reguler / IM Japan di LPK Saitama dan langsung mendaftar secara online dari HP — **tanpa repot membuat akun atau mengingat kata sandi** — sekaligus memudahkan tim admin LPK dalam memverifikasi data kesehatan, bukti transfer, serta mengelola informasi pembayaran dan dokumen Syarat & Ketentuan secara mandiri.

## Pengalaman Calon Siswa

1. **Membaca Halaman Utama (`/`):** Calon siswa melihat penghargaan **LPK Mitra IM Japan & Kemnaker RI Terbaik No. 1 di Indonesia**, benefit program IM Japan, fasilitas & garansi gratis mengulang kelas, transparansi biaya, persyaratan Laki-laki & Perempuan, testimoni alumni, serta FAQ.
2. **Membaca Syarat & Ketentuan (`/syarat-dan-ketentuan`):** Dapat langsung melihat dan mengunduh dokumen PDF resmi *Syarat dan Ketentuan Siswa LPK Saitama*.
3. **Mengisi Formulir Pendaftaran (`/daftar`):**
   - Tidak perlu daftar akun atau login.
   - Terdiri dari 5 langkah yang rapi: Data Pribadi & Orang Tua → Fisik & 17 Pertanyaan Kesehatan → Pendidikan, Minat & Kontak Darurat → Preview Syarat & Ketentuan, Info Pembayaran & Upload Berkas (Pas Foto latar putih + Bukti Transfer) → Periksa & Kirim.
   - Jika halaman tidak sengaja tertutup atau termuat ulang, isian tidak hilang karena tersimpan otomatis di perangkat calon siswa.
4. **Konfirmasi Pendaftaran:** Setelah mengirim, calon siswa langsung menerima **Nomor Pendaftaran (`IMJ-…`)** dan tombol **Konfirmasi ke Admin via WhatsApp** yang sudah terisi otomatis nama dan nomor pendaftarannya.

## Kemudahan untuk Tim Admin LPK Saitama

Admin masuk melalui halaman khusus `/login` dan dapat mengakses 4 menu utama:

1. **Ringkasan:** Melihat jumlah pendaftar masuk, status verifikasi, grafik harian 30 hari terakhir, sebaran jenis kelamin dan provinsi, serta pengingat otomatis apabila nomor rekening pembayaran belum dilengkapi.
2. **Pendaftar:**
   - Mencari dan memfilter pendaftar berdasarkan nama, nomor pendaftaran, nomor HP, status, jenis kelamin, atau tanggal daftar.
   - Membuka detail lengkap pendaftar dengan **penanda khusus untuk catatan medis/kesehatan yang dijawab "Ya"** agar tim cepat mengevaluasi kelayakan fisik.
   - Melihat dan mengunduh **Pas Foto** serta **Bukti Transfer**, langsung menghubungi via WhatsApp, **mencetak formulir**, mengubah status verifikasi (*Menunggu Verifikasi → Sedang Diproses → Diterima / Tidak Lolos*), dan **mengunduh seluruh data ke Excel (`.xlsx`)**.
3. **Pembayaran (Dinamis):** Mengubah nominal biaya pendaftaran, instruksi transfer, nomor & nama WhatsApp admin pembayaran, serta menambah/mengedit/menonaktifkan daftar rekening bank kapan saja tanpa perlu bantuan programmer.
4. **Syarat & Ketentuan (Dinamis):** Mengunggah file PDF Syarat & Ketentuan terbaru kapan saja; tampilan preview di formulir pendaftaran dan halaman publik langsung berubah mengikuti versi aktif, sementara versi lama tetap tersimpan sebagai arsip.
