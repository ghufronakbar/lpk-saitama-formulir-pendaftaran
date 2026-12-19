<?php

/*
|--------------------------------------------------------------------------
| Identitas & konfigurasi bawaan LPK Saitama — Program Reguler / IM Japan
|--------------------------------------------------------------------------
|
| Kontak pembayaran (nomor rekening, biaya pendaftaran, instruksi, dan nomor
| WhatsApp) dikelola dinamis oleh admin melalui Dashboard → Pembayaran.
| Nilai `whatsapp` di sini hanya fallback sebelum database di-seed.
|
*/

return [

    'name' => 'LPK Saitama',

    'legal_name' => 'PT Saitama Juara Mendunia',

    'sk_number' => '188.4/2691/24/2013',

    'since' => 2013,

    // Fallback format 08… sebelum pengaturan pembayaran dinamis diisi di database.
    'whatsapp' => env('LPK_WHATSAPP', '085702405405'),

    'address' => 'Jl. Pahlawan No. 9, Prajenan, Mertoyudan, Kab. Magelang, Jawa Tengah 56172',

    'maps_url' => 'https://maps.google.com/?q=LPK+Saitama+Jl+Pahlawan+No+9+Prajenan+Mertoyudan+Magelang',

    'links' => [
        'company' => 'https://ptsaitama.com',
        'lpk' => 'https://www.lpksaitama.com',
        'templates_drive' => 'https://drive.google.com/drive/folders/1bXEfY2Y8PZVzj2Mrx8Enu2ZVbYyx9iFF',
    ],

    /*
    | Meta tag & Open Graph yang dirender di server (resources/views/app.blade.php).
    | Tanpa SSR, crawler WhatsApp/Facebook tidak menjalankan JavaScript, jadi
    | judul & deskripsi untuk preview link harus ada di HTML awal.
    */
    'meta' => [
        'title' => 'Pendaftaran Program IM Japan - LPK Saitama Magelang',
        'description' => 'Formulir pendaftaran online Program Reguler / IM Japan LPK Saitama Magelang — LPK Mitra IM Japan & Kemnaker RI Terbaik No. 1 di Indonesia. Pelatihan bahasa Jepang hingga setara N4, persiapan seleksi lengkap, dan gratis mengulang hingga lolos.',
        'image' => 'og-image.jpg',
        'image_alt' => 'Pendaftaran Program IM Japan - LPK Saitama Magelang',
    ],

    /*
    | Akun admin awal untuk Database\Seeders\AdminSeeder (dipakai di lokal).
    | Di production lebih aman memakai `php artisan app:create-admin` (interaktif),
    | lalu kosongkan ADMIN_PASSWORD di .env.
    */
    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin LPK Saitama'),
        'email' => env('ADMIN_EMAIL'),
        'phone' => env('ADMIN_PHONE'),
        'password' => env('ADMIN_PASSWORD'),
    ],

];
