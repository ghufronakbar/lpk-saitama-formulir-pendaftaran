# Modul 02 — Autentikasi Khusus Admin

## Prinsip

- **Peserta tidak memerlukan akun.** Tidak ada fitur registrasi publik (`/register` dimatikan di `config/fortify.php`) dan tidak ada tautan "Masuk" untuk peserta di landing page.
- **Hanya Admin** yang dapat masuk melalui `/login` untuk mengakses `/dashboard/**` dan `/settings/**`.

## Mekanisme Login & Keamanan

- Login menerima **email atau nomor WhatsApp admin** pada satu kolom (`login`), dinormalisasi melalui `FortifyServiceProvider::normalizeIdentifier()`.
- `Fortify::authenticateUsing()` memverifikasi `$user->isAdmin()` dan `Hash::check()`, dengan dummy hash saat user tidak ditemukan untuk mencegah *user enumeration* berbasis waktu.
- Pembatasan percobaan login: 5 kali/menit per kombinasi identitas+IP.
- Lupa kata sandi admin tersedia lewat email reset (`Features::resetPasswords()`), dan cadangan CLI tersedia melalui:
  - `php artisan app:create-admin` — membuat akun admin baru secara interaktif (sandi min. 12 karakter).
  - `php artisan app:reset-password {identity}` — mengatur ulang kata sandi admin lewat SSH.
- Middleware `authenticateSessions()` otomatis mengeluarkan sesi perangkat lain ketika kata sandi diubah.

## File Terkait

- `config/fortify.php`, `app/Providers/FortifyServiceProvider.php`
- `app/Http/Middleware/EnsureRole.php`, `app/Http/Responses/LoginResponse.php`
- `app/Console/Commands/CreateAdmin.php`, `app/Console/Commands/ResetUserPassword.php`
- `resources/js/pages/auth/login.tsx`, `forgot-password.tsx`, `reset-password.tsx`
