<?php

use App\Http\Controllers\Admin\ApplicationController;
use App\Http\Controllers\Admin\ApplicationDocumentController;
use App\Http\Controllers\Admin\ApplicationExportController;
use App\Http\Controllers\Admin\ApplicationStatusController;
use App\Http\Controllers\Admin\BatchController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\PaymentSettingController;
use App\Http\Controllers\Admin\TermsDocumentController;
use App\Http\Controllers\PublicPageController;
use App\Http\Controllers\Registration\RegionController;
use App\Http\Controllers\Registration\RegistrationController;
use App\Http\Controllers\TermsFileController;
use Illuminate\Support\Facades\Route;

// Halaman publik
Route::get('/', [PublicPageController::class, 'home'])->name('home');
Route::get('syarat-dan-ketentuan', [PublicPageController::class, 'terms'])->name('terms');
Route::get('syarat-dan-ketentuan/file', [TermsFileController::class, 'terms'])->name('terms.file');
Route::get('dokumen/surat-pernyataan/file', [TermsFileController::class, 'statement'])->name('statement.file');
Route::get('kebijakan-privasi', [PublicPageController::class, 'privacy'])->name('privacy');

// Formulir pendaftaran publik (tanpa login/register peserta)
Route::redirect('form', '/daftar', 301);
Route::get('daftar', [RegistrationController::class, 'create'])->name('register.form');
Route::post('daftar', [RegistrationController::class, 'store'])
    ->middleware('throttle:submissions')
    ->name('register.store');
Route::get('daftar/sukses/{application}', [RegistrationController::class, 'success'])->name('register.success');

// Dropdown wilayah Indonesia berjenjang (publik)
Route::get('wilayah/{code?}', RegionController::class)
    ->where('code', '\d{2}|\d{4}|\d{6,7}')
    ->middleware('throttle:120,1')
    ->name('regions');

// Area admin — /dashboard/**
Route::middleware(['auth', 'role:admin'])->prefix('dashboard')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');

    // Angkatan pendaftaran (diatur admin)
    Route::name('dashboard.batches.')->prefix('angkatan')->group(function () {
        Route::get('/', [BatchController::class, 'index'])->name('index');
        Route::post('/', [BatchController::class, 'store'])->name('store');
        Route::put('{batch}', [BatchController::class, 'update'])->name('update');
        Route::patch('{batch}/status', [BatchController::class, 'toggle'])->name('toggle');
        Route::delete('{batch}', [BatchController::class, 'destroy'])->name('destroy');
    });

    // Pendaftar
    Route::name('dashboard.applications.')->prefix('pendaftar')->group(function () {
        Route::get('/', [ApplicationController::class, 'index'])->name('index');
        Route::get('export', ApplicationExportController::class)->middleware('throttle:10,1')->name('export');
        Route::get('{application}', [ApplicationController::class, 'show'])->name('show');
        Route::delete('{application}', [ApplicationController::class, 'destroy'])->name('destroy');
        Route::patch('{application}/status', ApplicationStatusController::class)->name('status');
        Route::get('{application}/berkas/{document}', ApplicationDocumentController::class)->name('documents.show');
    });

    // Kontak & rekening pembayaran dinamis
    Route::name('dashboard.payment.')->prefix('pembayaran')->group(function () {
        Route::get('/', [PaymentSettingController::class, 'edit'])->name('edit');
        Route::put('/', [PaymentSettingController::class, 'updateSettings'])->name('update');
        Route::post('rekening', [PaymentSettingController::class, 'storeAccount'])->name('accounts.store');
        Route::put('rekening/{account}', [PaymentSettingController::class, 'updateAccount'])->name('accounts.update');
        Route::delete('rekening/{account}', [PaymentSettingController::class, 'destroyAccount'])->name('accounts.destroy');
    });

    // Dokumen resmi dinamis: Syarat & Ketentuan + Surat Pernyataan Siswa Baru
    Route::name('dashboard.terms.')->prefix('syarat-ketentuan')->group(function () {
        Route::get('/', [TermsDocumentController::class, 'index'])->name('index');
        Route::post('/', [TermsDocumentController::class, 'store'])->middleware('throttle:uploads')->name('store');
        Route::patch('{termsDocument}/aktifkan', [TermsDocumentController::class, 'activate'])->name('activate');
        Route::delete('{termsDocument}', [TermsDocumentController::class, 'destroy'])->name('destroy');
        Route::get('{termsDocument}/file', [TermsDocumentController::class, 'file'])->name('file');
    });
});

require __DIR__.'/settings.php';
