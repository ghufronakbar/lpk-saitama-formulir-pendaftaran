<?php

namespace Database\Seeders;

use App\Models\Batch;
use Illuminate\Database\Seeder;

/**
 * Menyiapkan 1 angkatan pendaftaran awal yang terbuka (idempoten).
 * Admin dapat mengubah nama, periode, menambah angkatan baru, atau menutupnya lewat Dashboard → Angkatan.
 */
class BatchSeeder extends Seeder
{
    public function run(): void
    {
        if (Batch::query()->exists()) {
            return;
        }

        Batch::query()->create([
            'name' => 'Angkatan Reguler 2027',
            'period_label' => 'Pendaftaran Dibuka',
            'description' => 'Sesuaikan nama angkatan dan jadwal masuk melalui menu Dashboard → Angkatan.',
            'is_open' => true,
            'sort_order' => 1,
        ]);

        $this->command?->info('Angkatan pendaftaran awal dibuat.');
    }
}
