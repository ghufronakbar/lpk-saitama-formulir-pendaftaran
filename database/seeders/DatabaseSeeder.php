<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Laravolt\Indonesia\Seeds\DatabaseSeeder as RegionSeeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RegionSeeder::class);
        $this->call(AdminSeeder::class);
        $this->call(BatchSeeder::class);
        $this->call(PaymentSeeder::class);
        $this->call(TermsSeeder::class);
    }
}
