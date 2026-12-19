<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('admin bisa membuka halaman profil dan mengubah nama atau email', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('settings/profile'));

    $this->actingAs($admin)
        ->patch(route('profile.update'), ['name' => '  Admin   Baru ', 'email' => 'Admin.Baru@Example.com'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($admin->refresh()->only(['name', 'email']))
        ->toBe(['name' => 'Admin Baru', 'email' => 'admin.baru@example.com']);
});

test('fitur hapus akun tidak tersedia', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->delete('/settings/profile')->assertMethodNotAllowed();

    expect(User::find($admin->id))->not->toBeNull();
});

test('kata sandi admin bisa diganti', function () {
    $admin = User::factory()->admin()->create(['password' => 'kata-sandi-lama']);

    $this->actingAs($admin)
        ->from(route('security.edit'))
        ->put(route('user-password.update'), [
            'current_password' => 'kata-sandi-lama',
            'password' => 'kata-sandi-baru',
            'password_confirmation' => 'kata-sandi-baru',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('security.edit'));

    expect(Hash::check('kata-sandi-baru', $admin->refresh()->password))->toBeTrue();
});

test('kata sandi lama harus benar untuk menggantinya', function () {
    $admin = User::factory()->admin()->create(['password' => 'kata-sandi-lama']);

    $this->actingAs($admin)
        ->put(route('user-password.update'), [
            'current_password' => 'salah',
            'password' => 'kata-sandi-baru',
            'password_confirmation' => 'kata-sandi-baru',
        ])
        ->assertSessionHasErrors('current_password');
});

test('halaman kata sandi bisa dibuka tanpa konfirmasi ulang', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('security.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('settings/security')->has('passwordRules'));
});
