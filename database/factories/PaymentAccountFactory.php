<?php

namespace Database\Factories;

use App\Models\PaymentAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PaymentAccount>
 */
class PaymentAccountFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'bank_name' => fake()->randomElement(['Bank BRI', 'Bank Mandiri', 'Bank BCA', 'Bank BNI']),
            'account_number' => fake()->numerify('####-##-######-##-#'),
            'account_holder' => 'PT Saitama Juara Mendunia',
            'notes' => 'Rekening resmi pembayaran pendaftaran',
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
