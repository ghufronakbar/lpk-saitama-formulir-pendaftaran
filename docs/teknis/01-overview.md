# Arsitektur Sistem

Aplikasi **Formulir Pendaftaran Program Reguler / IM Japan — LPK Saitama** (`formulirpendaftaran.lpksaitama.my.id`) dibangun dengan **Laravel 13** (PHP 8.4) dan **Inertia.js v3 + React 19 + TypeScript + Tailwind CSS 4**.

## Gambaran Umum

- **Monolit tanpa API terpisah:** Controller Laravel mengirim props langsung ke komponen React lewat Inertia.js. TypeScript route helper dihasilkan otomatis oleh **Laravel Wayfinder**.
- **Tanpa Node.js di production:** Asset frontend di-build sekali di mesin developer (`npm run build`) lalu diunggah bersama kode PHP oleh `deploy.sh`.
- **Pemisahan bundle:** Halaman publik (`/`, `/daftar`, `/syarat-dan-ketentuan`, `/kebijakan-privasi`) memakai `PublicLayout` yang ringan; layout dashboard admin (`AppLayout`) dimuat *lazy* hanya ketika admin masuk ke `/dashboard/**` atau `/settings/**`.
- **Tanpa akun peserta:** Pendaftar mengisi langsung di `/daftar` dengan penyimpanan sementara di `localStorage`, lalu pengiriman atomik (`POST /daftar`) menyimpan data formulir dan 2 berkas wajib ke database & disk privat.

## Peta Route Utama

### Area Publik

| Metode | URL | Controller | Fungsi |
|---|---|---|---|
| GET | `/` | `PublicPageController@home` | Landing page Program Reguler / IM Japan |
| GET | `/syarat-dan-ketentuan` | `PublicPageController@terms` | Halaman preview penuh PDF S&K dinamis |
| GET | `/syarat-dan-ketentuan/file` | `TermsFileController` | Stream inline/download PDF S&K aktif |
| GET | `/kebijakan-privasi` | `PublicPageController@privacy` | Kebijakan privasi UU PDP |
| GET | `/daftar` (redirect `/form`) | `RegistrationController@create` | Formulir pendaftaran 5 langkah |
| POST | `/daftar` | `RegistrationController@store` | Validasi, simpan pendaftar + Pas Foto + Bukti Transfer |
| GET | `/daftar/sukses/{application}` | `RegistrationController@success` | Halaman konfirmasi & nomor pendaftaran (terbatas sesi) |
| GET | `/wilayah/{code?}` | `RegionController` | Dropdown wilayah Indonesia Laravolt (JSON + cache) |

### Area Admin (`/login` & `/dashboard/**`)

Dilindungi autentikasi Fortify (tanpa `/register`) dan middleware `role:admin`.

| Metode | URL | Controller | Fungsi |
|---|---|---|---|
| GET | `/dashboard` | `Admin\DashboardController` | Ringkasan angka, peringatan setup, grafik 30 hari |
| GET | `/dashboard/pendaftar` | `Admin\ApplicationController@index` | Daftar pendaftar, cari & filter |
| GET | `/dashboard/pendaftar/export` | `Admin\ApplicationExportController` | Unduh `.xlsx` sesuai filter aktif |
| GET | `/dashboard/pendaftar/{application}` | `Admin\ApplicationController@show` | Detail lengkap, galeri berkas, cetak formulir |
| PATCH | `/dashboard/pendaftar/{application}/status` | `Admin\ApplicationStatusController` | Ubah status verifikasi + catatan |
| DELETE | `/dashboard/pendaftar/{application}` | `Admin\ApplicationController@destroy` | Hapus permanen pendaftar & berkasnya |
| GET | `/dashboard/pendaftar/{application}/berkas/{type}` | `Admin\ApplicationDocumentController` | Pratinjau/unduh Pas Foto atau Bukti Transfer |
| GET/PUT | `/dashboard/pembayaran` | `Admin\PaymentSettingController` | Kelola biaya, instruksi & kontak WA dinamis |
| POST/PUT/DELETE | `/dashboard/pembayaran/rekening/{account?}` | `Admin\PaymentSettingController` | Tambah, edit, aktif/nonaktif, hapus rekening |
| GET/POST | `/dashboard/syarat-ketentuan` | `Admin\TermsDocumentController` | Kelola & unggah versi baru PDF S&K |
| PATCH/DELETE/GET | `/dashboard/syarat-ketentuan/{termsDocument}/*` | `Admin\TermsDocumentController` | Aktifkan versi, hapus arsip, stream PDF |
| GET/PATCH/PUT | `/settings/*` | `Settings\*Controller` | Profil admin, ganti kata sandi, tampilan tema |
