# Modul 04 — Penyimpanan & Keamanan Berkas

## 7 Jenis Berkas Wajib (`App\Enums\DocumentType`)

| Kode | Label | Format Diterima | Jumlah File | Batas Ukuran |
|---|---|---|---|---|
| `photo` | Pas Foto Soft File (Background Merah) | JPG, PNG | 1 file | 5 MB |
| `ktp` | KTP Siswa | JPG, PNG, PDF | 1 file | 5 MB |
| `kk` | Kartu Keluarga (KK) | JPG, PNG, PDF | 1 file | 5 MB |
| `akta` | Akta Kelahiran | JPG, PNG, PDF | 1 file | 5 MB |
| `ijazah` | Ijazah SD s.d. Pendidikan Terakhir | JPG, PNG, PDF | 1–5 file | 5 MB / file |
| `parent_ktp` | KTP Orang Tua / Wali | JPG, PNG, PDF | 1 file | 5 MB |
| `payment_proof` | Bukti Transfer Pendaftaran | JPG, PNG, PDF | 1 file | 5 MB |

## Alur Pemrosesan

1. **Di Browser (`resources/js/lib/documents.ts`):**
   - Validasi ekstensi/MIME dan ukuran sebelum dipilih.
   - Foto JPG/PNG otomatis diperkecil di canvas (`createImageBitmap`, sisi terpanjang maks. 2000 px, JPEG kualitas 82%) agar total payload tetap ringan saat mengirim 7–11 file dari ponsel.
2. **Di Server (`app/Services/DocumentStorage.php`):**
   - Validasi MIME berdasarkan isi biner (`finfo`), bukan ekstensi/header browser.
   - Semua gambar di-decode dengan Intervention Image (GD) lalu di-encode ulang ke JPEG (strip EXIF/GPS & konten sisipan).
   - File PDF diperiksa header `%PDF-` dan dipindai dari kata kunci konten aktif (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/RichMedia`).
   - Disimpan ke disk `local` (`storage/app/private/berkas/{ulid}/{type}-{ulid}.{ext}`) secara atomik di dalam transaksi DB submit; bila terjadi kegagalan, file yang sempat tertulis langsung dihapus.
3. **Penyajian ke Admin (`Admin\ApplicationDocumentController`):**
   - Diakses lewat `/dashboard/pendaftar/{application}/berkas/{document}` (berdasarkan ID berkas, mendukung multi-file ijazah) di balik `auth`, `role:admin`, dan `ApplicationPolicy::view`.
   - Header ketat: `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, dan `Content-Security-Policy: sandbox; ...`.
4. **Pembersihan File Yatim:** Perintah `php artisan app:prune-orphan-documents` dijalankan cron harian cPanel.
