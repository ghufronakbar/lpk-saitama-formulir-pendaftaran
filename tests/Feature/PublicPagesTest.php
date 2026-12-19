<?php

use Database\Seeders\BatchSeeder;
use Database\Seeders\PaymentSeeder;
use Database\Seeders\TermsSeeder;
use Illuminate\Support\Facades\Storage;

test('halaman publik landing page, syarat ketentuan, template surat pernyataan, dan privasi dapat dibuka tanpa login', function () {
    Storage::fake('local');
    $this->seed(BatchSeeder::class);
    $this->seed(PaymentSeeder::class);
    $this->seed(TermsSeeder::class);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('landing/index')
            ->has('openBatches', 1)
            ->has('payment')
            ->has('terms')
            ->has('statement')
            ->where('payment.registration_fee', 250000));

    $this->get(route('terms'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('landing/terms')
            ->where('terms.title', 'Syarat dan Ketentuan Siswa LPK Saitama')
            ->where('statement.title', 'Surat Pernyataan Siswa Baru LPK Saitama'));

    $this->get(route('terms.file'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN');

    $this->get(route('statement.file'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN');

    $this->get(route('privacy'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('landing/privacy'));
});

test('rute /form dialihkan permanen ke /daftar dan rute /register tidak tersedia', function () {
    $this->get('/form')->assertRedirect('/daftar');
    $this->get('/register')->assertNotFound();
});
