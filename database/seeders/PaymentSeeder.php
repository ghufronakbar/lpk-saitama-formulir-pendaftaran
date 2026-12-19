<?php

namespace Database\Seeders;

use App\Models\PaymentAccount;
use App\Models\PaymentSetting;
use App\Support\PhoneNumber;
use Illuminate\Database\Seeder;

/**
 * Menyiapkan pengaturan kontak pembayaran awal (idempoten).
 *
 * Jika sudah ada data di database (mis. diubah admin di production),
 * seeder tidak menimpanya.
 */
class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        if (! PaymentSetting::query()->exists()) {
            $whatsapp = PhoneNumber::normalize((string) config('lpk.whatsapp', '085702405405'));

            PaymentSetting::query()->create([
                'registration_fee' => PaymentSetting::DEFAULT_REGISTRATION_FEE,
                'payment_instructions' => PaymentSetting::DEFAULT_INSTRUCTIONS,
                'whatsapp_number' => PhoneNumber::isValid($whatsapp) ? $whatsapp : '085702405405',
                'whatsapp_name' => 'Admin Pembayaran LPK Saitama',
                'whatsapp_message_template' => PaymentSetting::DEFAULT_WHATSAPP_TEMPLATE,
            ]);

            $this->command?->info('Pengaturan pembayaran awal dibuat.');
        }

        if (! PaymentAccount::query()->exists()) {
            PaymentAccount::query()->create([
                'bank_name' => 'Bank BRI',
                'account_number' => 'Hubungi Admin via WhatsApp',
                'account_holder' => 'PT Saitama Juara Mendunia',
                'notes' => 'Rekening resmi LPK Saitama (lengkapi nomor rekening melalui Dashboard → Pembayaran)',
                'is_active' => true,
                'sort_order' => 1,
            ]);

            $this->command?->info('Rekening awal Bank BRI a.n. PT Saitama Juara Mendunia dibuat (lengkapi nomor rekening di dashboard).');
        }
    }
}
