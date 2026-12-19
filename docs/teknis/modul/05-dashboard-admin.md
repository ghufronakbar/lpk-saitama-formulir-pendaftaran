# Modul 05 — Dashboard Admin & Export Excel

## Menu Sidebar Admin

1. **Ringkasan (`/dashboard`)** — `Admin\DashboardController`
   - Kartu statistik jumlah pendaftar (Total, Menunggu Verifikasi, Sedang Diproses, Diterima, Tidak Lolos).
   - Banner peringatan cepat apabila rekening pembayaran aktif masih placeholder atau dokumen PDF S&K belum aktif.
   - Grafik batang 30 hari terakhir (`DailyChart`), komposisi jenis kelamin, dan 6 provinsi teratas (`BarList`).
   - 5 pendaftar terbaru.
2. **Pendaftar (`/dashboard/pendaftar`)** — `Admin\ApplicationController`
   - Pencarian cepat berdasarkan nama, nomor pendaftaran (`IMJ-…`), nomor HP/WA (otomatis normalisasi), email, atau nama orang tua.
   - Filter status, jenis kelamin, dan rentang tanggal daftar.
   - Kolom indikator cepat jumlah catatan medis yang dijawab "Ya".
   - Detail pendaftar (`/dashboard/pendaftar/{ulid}`):
     - Seluruh data identitas, orang tua, alamat, fisik & kebiasaan, 17 pertanyaan kesehatan (baris "Ya" disorot kuning), pendidikan, minat/motivasi, pengalaman kerja, kontak darurat, dan versi S&K yang disetujui.
     - Galeri Pas Foto & Bukti Transfer dengan lightbox perbesar & tombol unduh.
     - Tombol **Cetak Formulir** (gaya khusus `@media print` menyembunyikan sidebar & panel aksi) serta tombol cepat **WhatsApp Peserta**.
     - Panel **Ubah Status** (`submitted`, `in_review`, `accepted`, `rejected`) + catatan internal + riwayat perubahan status.
     - Panel **Hapus Pendaftar** permanen (konfirmasi ketik `HAPUS`).
3. **Pembayaran (`/dashboard/pembayaran`)** — lihat [06-pembayaran.md](06-pembayaran.md).
4. **Syarat & Ketentuan (`/dashboard/syarat-ketentuan`)** — lihat [07-syarat-ketentuan.md](07-syarat-ketentuan.md).

## Export Excel (`.xlsx`)

- Endpoint: `GET /dashboard/pendaftar/export` (mengikuti filter aktif, batas 5.000 baris sinkron).
- Kelas: `app/Exports/ApplicationsExport.php` (`maatwebsite/excel`).
- Mencakup seluruh kolom formulir IM Japan termasuk 34 kolom 17 pertanyaan kesehatan + keterangannya, riwayat pendidikan, pengalaman kerja, kontak darurat, versi S&K, serta hyperlink klik-langsung untuk **Pas Foto** dan **Bukti Transfer**.
- Nomor HP diformat teks (`@`) dan seluruh string dilindungi anti-formula-injection (`quotePrefix`).
