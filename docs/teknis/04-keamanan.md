# Keamanan & Pelindungan Data Pribadi (UU PDP)

## 1. Keamanan Formulir Publik Tanpa Login

- **Rate limiting:** `POST /daftar` dibatasi `10 request/menit` per IP (`RateLimiter::for('submissions')`). Endpoint `/wilayah` dibatasi `120 request/menit`.
- **Honeypot anti-bot:** Field tersembunyi `website` divalidasi `max:0` sehingga bot spam otomatis ditolak tanpa merepotkan pendaftar manusia.
- **Proteksi halaman konfirmasi (`/daftar/sukses/{ulid}`):** Hanya dapat dibuka oleh sesi browser yang baru saja mengirim pendaftaran tersebut (atau admin yang login). Pengunjung lain yang mencoba menebak URL mendapatkan `404`.
- **Nomor pendaftaran non-sekuensial:** Menggunakan 8 karakter akhir ULID (`IMJ-XXXXXXXX`), bukan auto-increment ID.

## 2. Keamanan Berkas Unggahan

- **Penyimpanan privat:** Pas Foto (`photo`) dan Bukti Transfer (`payment_proof`) disimpan di `storage/app/private/berkas/{ulid}/` (di luar `public/`), dengan nama file acak buatan server.
- **Akses terbatas admin:** Berkas pendaftar hanya disajikan lewat `GET /dashboard/pendaftar/{application}/berkas/{type}` di balik middleware `auth` + `role:admin` + `ApplicationPolicy::view`.
- **Sanitasi file di server (`DocumentStorage`):**
  - Deteksi MIME dari isi biner (`finfo`), bukan ekstensi browser.
  - Semua gambar di-decode lalu di-encode ulang ke JPEG (maks. 2000 px) dengan strip metadata EXIF/GPS dan konten polyglot.
  - File PDF (bukti transfer & Syarat & Ketentuan) diperiksa header `%PDF-` serta heuristik konten aktif (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/RichMedia`), termasuk pada stream terkompresi (dengan batas anti zip-bomb).
- **Penyajian PDF Syarat & Ketentuan (`TermsStorage`):** Disajikan dengan header `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan `Content-Security-Policy: frame-ancestors 'self'` agar aman di-embed sebagai preview di halaman sendiri tanpa bisa di-embed domain lain.

## 3. Keamanan Panel Admin

- Rute registrasi publik (`/register`) dimatikan di `config/fortify.php`.
- Autentikasi memeriksa `$user->isAdmin()` secara eksplisit, dengan proteksi timing attack (`Hash::make` saat user tidak ditemukan) dan rate limit login 5 percobaan/menit per kombinasi identitas+IP.
- Perubahan kata sandi admin otomatis mengeluarkan sesi di perangkat lain (`authenticateSessions()`).
- Penghapusan data pendaftar memerlukan konfirmasi ketik `HAPUS` dan dicatat di log audit tanpa menyimpan data pribadi ke file log.

## 4. Keamanan Export Excel

Seluruh nilai string di `ApplicationsExport` ditulis eksplisit sebagai `DataType::TYPE_STRING`, dan teks yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r` diberi `quotePrefix(true)` untuk mencegah *CSV/Excel Formula Injection*.

## 5. Kepatuhan UU PDP

Data kesehatan (17 pertanyaan riwayat medis) adalah data pribadi spesifik. Persetujuan pendaftar dicatat dengan stempel waktu (`terms_accepted_at`, `declaration_accepted_at`) beserta versi dokumen Syarat & Ketentuan (`terms_document_id`), dan pendaftar memiliki hak penghapusan data melalui admin.
