# Modul 06 — Kontak & Rekening Pembayaran Dinamis

## Tujuan

Memungkinkan admin LPK Saitama mengubah nominal biaya pendaftaran, instruksi pembayaran, kontak WhatsApp resmi, dan daftar rekening tujuan transfer secara langsung dari dashboard tanpa mengubah kode atau redeploy.

## Struktur Data

1. **`payment_settings`** (`App\Models\PaymentSetting`, 1 baris):
   - `registration_fee`: nominal biaya pendaftaran dalam rupiah (bawaan `250000`).
   - `payment_instructions`: teks instruksi transfer & peringatan rekening resmi.
   - `whatsapp_number`: nomor WhatsApp kontak pembayaran/konsultasi (dinormalisasi `08…`). Nilai ini juga dipakai otomatis di seluruh tombol WhatsApp landing page, footer, floating button, dan halaman konfirmasi sukses.
   - `whatsapp_name`: nama kontak yang tampil di formulir (bawaan `Admin Pembayaran LPK Saitama`).
   - `whatsapp_message_template`: pesan pembuka otomatis saat klik tombol WhatsApp konfirmasi.
2. **`payment_accounts`** (`App\Models\PaymentAccount`, banyak baris):
   - `bank_name`, `account_number`, `account_holder`, `notes`, `is_active`, `sort_order`.
   - Hanya rekening dengan `is_active = true` yang tampil pada langkah 4 formulir pendaftaran, lengkap dengan tombol **Salin No. Rekening**.

## Seed Awal & Pengaman

`Database\Seeders\PaymentSeeder` mengisi data awal secara idempoten (tidak menimpa jika sudah ada), termasuk 1 entri `Bank BRI` a.n. `PT Saitama Juara Mendunia` dengan teks placeholder aman (`Hubungi Admin via WhatsApp`) agar tidak ada nomor rekening palsu. Selama masih placeholder, tombol salin disembunyikan dan banner peringatan tampil di dashboard admin.

## File Terkait

- Model & Presenter: `app/Models/PaymentSetting.php`, `app/Models/PaymentAccount.php`, `app/Presenters/PaymentPresenter.php`
- Controller & Request: `app/Http/Controllers/Admin/PaymentSettingController.php`, `UpdatePaymentSettingRequest.php`, `PaymentAccountRequest.php`
- Halaman Admin: `resources/js/pages/admin/payment/edit.tsx`
