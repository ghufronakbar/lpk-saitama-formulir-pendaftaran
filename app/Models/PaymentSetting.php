<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pengaturan dinamis kontak pembayaran & biaya pendaftaran (1 baris).
 *
 * @property int $id
 * @property int $registration_fee
 * @property string|null $payment_instructions
 * @property string $whatsapp_number
 * @property string $whatsapp_name
 * @property string|null $whatsapp_message_template
 * @property int|null $updated_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable([
    'registration_fee',
    'payment_instructions',
    'whatsapp_number',
    'whatsapp_name',
    'whatsapp_message_template',
])]
class PaymentSetting extends Model
{
    public const DEFAULT_REGISTRATION_FEE = 250_000;

    public const DEFAULT_INSTRUCTIONS = "Transfer biaya pendaftaran hanya melalui rekening resmi LPK Saitama di bawah ini. Simpan bukti transfer (struk/screenshot m-Banking) untuk diunggah pada formulir, lalu konfirmasi ke Admin Pembayaran melalui WhatsApp apabila diperlukan.\n\nSegala pembayaran ke rekening selain yang tertera di halaman ini bukan tanggung jawab LPK Saitama.";

    public const DEFAULT_WHATSAPP_TEMPLATE = 'Halo Admin LPK Saitama, saya ingin mengonfirmasi pembayaran pendaftaran Program IM Japan.';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'registration_fee' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Ambil baris pengaturan pembayaran saat ini, atau buat fallback in-memory
     * yang aman jika seeder belum pernah dijalankan.
     */
    public static function current(): self
    {
        $setting = self::query()->first();

        if ($setting !== null) {
            return $setting;
        }

        return new self([
            'registration_fee' => self::DEFAULT_REGISTRATION_FEE,
            'payment_instructions' => self::DEFAULT_INSTRUCTIONS,
            'whatsapp_number' => (string) config('lpk.whatsapp', '085702405405'),
            'whatsapp_name' => 'Admin Pembayaran LPK Saitama',
            'whatsapp_message_template' => self::DEFAULT_WHATSAPP_TEMPLATE,
        ]);
    }
}
