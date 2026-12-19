<?php

namespace Database\Factories;

use App\Models\Batch;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Batch>
 */
class BatchFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'Angkatan '.fake()->unique()->numberBetween(1, 999),
            'period_label' => 'Masuk '.fake()->randomElement(['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni']).' 2027',
            'description' => 'Program Reguler persiapan seleksi IM Japan (±4 bulan).',
            'is_open' => true,
            'sort_order' => 1,
        ];
    }

    public function closed(): static
    {
        return $this->state(fn () => ['is_open' => false]);
    }
}
