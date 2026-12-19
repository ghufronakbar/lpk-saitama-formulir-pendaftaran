<?php

use App\Enums\ApplicationStatus;
use App\Enums\DocumentType;
use App\Enums\TemplateKind;
use App\Exports\ApplicationsExport;
use App\Models\Application;
use App\Models\Batch;
use App\Models\PaymentAccount;
use App\Models\PaymentSetting;
use App\Models\TermsDocument;
use App\Models\User;
use App\Support\ApplicationFilters;
use Database\Seeders\BatchSeeder;
use Database\Seeders\PaymentSeeder;
use Database\Seeders\TermsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;

test('tamu tidak bisa mengakses dashboard admin dan diarahkan ke login', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->get(route('dashboard.batches.index'))->assertRedirect(route('login'));
    $this->get(route('dashboard.payment.edit'))->assertRedirect(route('login'));
    $this->get(route('dashboard.terms.index'))->assertRedirect(route('login'));
});

test('admin dapat mengelola angkatan (tambah, ubah, buka/tutup, dan proteksi hapus bila ada pendaftar)', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('dashboard.batches.store'), [
            'name' => 'Angkatan 50',
            'period_label' => 'Masuk Maret 2027',
            'description' => 'Gelombang reguler',
            'is_open' => true,
            'sort_order' => 1,
        ])
        ->assertRedirect(route('dashboard.batches.index'));

    $batch = Batch::query()->where('name', 'Angkatan 50')->firstOrFail();

    $this->actingAs($admin)
        ->patch(route('dashboard.batches.toggle', $batch))
        ->assertRedirect(route('dashboard.batches.index'));
    expect($batch->refresh()->is_open)->toBeFalse();

    $this->actingAs($admin)
        ->put(route('dashboard.batches.update', $batch), [
            'name' => 'Angkatan 50 Revisi',
            'period_label' => 'Masuk April 2027',
            'description' => '',
            'is_open' => true,
            'sort_order' => 2,
        ])
        ->assertRedirect(route('dashboard.batches.index'));
    expect($batch->refresh()->name)->toBe('Angkatan 50 Revisi')
        ->and($batch->is_open)->toBeTrue();

    // Angkatan yang sudah memiliki pendaftar tidak boleh dihapus.
    $application = Application::factory()->create(['batch_id' => $batch->id]);

    $this->actingAs($admin)
        ->delete(route('dashboard.batches.destroy', $batch))
        ->assertRedirect(route('dashboard.batches.index'));
    expect(Batch::query()->whereKey($batch->id)->exists())->toBeTrue();

    // Setelah pendaftarnya dihapus, angkatan baru boleh dihapus.
    $application->delete();

    $this->actingAs($admin)
        ->delete(route('dashboard.batches.destroy', $batch))
        ->assertRedirect(route('dashboard.batches.index'));
    expect(Batch::query()->whereKey($batch->id)->exists())->toBeFalse();
});

test('admin dapat melihat ringkasan, filter angkatan, detail pendaftar, berkas multi-file, ubah status, export Excel, dan hapus permanen', function () {
    Storage::fake('local');
    $this->seed(BatchSeeder::class);
    $this->seed(PaymentSeeder::class);
    $this->seed(TermsSeeder::class);

    $admin = User::factory()->admin()->create();
    $batchA = Batch::factory()->create(['name' => 'Angkatan 45']);
    $batchB = Batch::factory()->create(['name' => 'Angkatan 46']);

    $application = Application::factory()->create([
        'batch_id' => $batchA->id,
        'full_name' => '=SUM(A1:A2) Budi',
        'has_scar' => true,
        'scar_note' => 'Luka kecil di lutut',
    ]);
    Application::factory()->create(['batch_id' => $batchB->id]);

    $photoPath = "berkas/{$application->ulid}/photo-test.jpg";
    $ijazah1Path = "berkas/{$application->ulid}/ijazah-1.jpg";
    $ijazah2Path = "berkas/{$application->ulid}/ijazah-2.jpg";
    Storage::disk('local')->put($photoPath, 'fake-jpg');
    Storage::disk('local')->put($ijazah1Path, 'fake-ijazah-1');
    Storage::disk('local')->put($ijazah2Path, 'fake-ijazah-2');

    $photoDoc = $application->documents()->create([
        'type' => DocumentType::Photo,
        'path' => $photoPath,
        'original_name' => 'foto.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 8,
    ]);
    $application->documents()->create([
        'type' => DocumentType::Ijazah,
        'path' => $ijazah1Path,
        'original_name' => 'ijazah-sd.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 13,
    ]);
    $application->documents()->create([
        'type' => DocumentType::Ijazah,
        'path' => $ijazah2Path,
        'original_name' => 'ijazah-smk.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 13,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/dashboard')
            ->where('stats.total', 2)
            ->where('alerts.no_open_batch', false)
            ->where('alerts.payment_needs_setup', true));

    // Filter angkatan hanya mengembalikan pendaftar batchA.
    $this->actingAs($admin)
        ->get(route('dashboard.applications.index', ['batch' => $batchA->id]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/applications/index')
            ->has('applications.data', 1)
            ->where('applications.data.0.batch_name', 'Angkatan 45'));

    $this->actingAs($admin)
        ->get(route('dashboard.applications.show', $application))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/applications/show')
            ->where('application.health_flags_count', 1)
            ->has('documents', 7));

    $this->actingAs($admin)
        ->get(route('dashboard.applications.documents.show', [$application, $photoDoc]))
        ->assertOk();

    $this->actingAs($admin)
        ->patch(route('dashboard.applications.status', $application), [
            'status' => ApplicationStatus::Accepted->value,
            'note' => 'Bukti transfer cocok',
        ])
        ->assertRedirect(route('dashboard.applications.show', $application));

    expect($application->refresh()->status)->toBe(ApplicationStatus::Accepted);

    Excel::fake();
    $this->actingAs($admin)
        ->get(route('dashboard.applications.export', ['batch' => $batchA->id]))
        ->assertOk();
    Excel::assertDownloaded(
        'pendaftar-im-japan-'.now()->format('Ymd-Hi').'.xlsx',
        fn (ApplicationsExport $export) => $export->query()->count() === 1,
    );

    $export = new ApplicationsExport(ApplicationFilters::fromRequest(request()));
    expect($export->headings())->toContain(
        'Angkatan',
        'Berkas Pas Foto Soft File (Background Merah)',
        'Berkas KTP Siswa',
        'Berkas Kartu Keluarga (KK)',
        'Berkas Akta Kelahiran',
        'Berkas Ijazah SD s.d. Pendidikan Terakhir',
        'Berkas KTP Orang Tua / Wali',
        'Berkas Bukti Transfer Pendaftaran',
    );

    $this->actingAs($admin)
        ->delete(route('dashboard.applications.destroy', $application))
        ->assertRedirect();

    Storage::disk('local')->assertMissing($photoPath);
    Storage::disk('local')->assertMissing($ijazah1Path);
    Storage::disk('local')->assertMissing($ijazah2Path);
});

test('admin dapat mengelola kontak dan daftar rekening pembayaran secara dinamis', function () {
    $this->seed(BatchSeeder::class);
    $this->seed(PaymentSeeder::class);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('dashboard.payment.update'), [
            'registration_fee' => 300000,
            'payment_instructions' => 'Transfer ke rekening resmi BRI/Mandiri.',
            'whatsapp_number' => '+62 811-2233-4455',
            'whatsapp_name' => 'Keuangan LPK Saitama',
            'whatsapp_message_template' => 'Halo Keuangan LPK Saitama, konfirmasi transfer.',
        ])
        ->assertRedirect(route('dashboard.payment.edit'));

    expect(PaymentSetting::current()->registration_fee)->toBe(300000)
        ->and(PaymentSetting::current()->whatsapp_number)->toBe('081122334455');

    $this->actingAs($admin)
        ->post(route('dashboard.payment.accounts.store'), [
            'bank_name' => 'Bank Mandiri',
            'account_number' => '136-00-1234567-8',
            'account_holder' => 'PT Saitama Juara Mendunia',
            'notes' => 'Rekening utama',
            'is_active' => true,
            'sort_order' => 2,
        ])
        ->assertRedirect(route('dashboard.payment.edit'));

    $account = PaymentAccount::query()->where('bank_name', 'Bank Mandiri')->firstOrFail();

    $this->get(route('register.form'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('payment.registration_fee', 300000)
            ->where('payment.whatsapp_number', '081122334455'));

    $this->actingAs($admin)
        ->delete(route('dashboard.payment.accounts.destroy', $account))
        ->assertRedirect(route('dashboard.payment.edit'));

    expect(PaymentAccount::query()->whereKey($account->id)->exists())->toBeFalse();
});

test('admin dapat mengunggah, mengaktifkan ulang, dan menghapus arsip PDF S&K maupun Surat Pernyataan secara terpisah', function () {
    Storage::fake('local');
    $this->seed(TermsSeeder::class);
    $admin = User::factory()->admin()->create();

    $firstTerms = TermsDocument::active(TemplateKind::Terms);
    $firstStatement = TermsDocument::active(TemplateKind::Statement);
    expect($firstTerms)->not->toBeNull()
        ->and($firstStatement)->not->toBeNull();

    $pdfV2 = "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << >>\n%%EOF";

    $this->actingAs($admin)
        ->post(route('dashboard.terms.store'), [
            'kind' => TemplateKind::Statement->value,
            'title' => 'Surat Pernyataan Siswa Baru 2027',
            'version_label' => 'v2.0',
            'file' => UploadedFile::fake()->createWithContent('pernyataan-2027.pdf', $pdfV2),
        ])
        ->assertRedirect(route('dashboard.terms.index'));

    // Mengunggah Surat Pernyataan baru tidak menonaktifkan Syarat & Ketentuan.
    expect(TermsDocument::active(TemplateKind::Terms)?->id)->toBe($firstTerms->id);

    $secondStatement = TermsDocument::active(TemplateKind::Statement);
    expect($secondStatement)->not->toBeNull()
        ->and($secondStatement->id)->not->toBe($firstStatement->id)
        ->and($secondStatement->version_label)->toBe('v2.0');

    // Dokumen aktif tidak boleh dihapus.
    $this->actingAs($admin)
        ->delete(route('dashboard.terms.destroy', $secondStatement))
        ->assertRedirect(route('dashboard.terms.index'));
    expect(TermsDocument::query()->whereKey($secondStatement->id)->exists())->toBeTrue();

    // Aktifkan ulang versi pertama lalu hapus versi kedua.
    $this->actingAs($admin)
        ->patch(route('dashboard.terms.activate', $firstStatement))
        ->assertRedirect(route('dashboard.terms.index'));
    expect(TermsDocument::active(TemplateKind::Statement)?->id)->toBe($firstStatement->id);

    $this->actingAs($admin)
        ->delete(route('dashboard.terms.destroy', $secondStatement))
        ->assertRedirect(route('dashboard.terms.index'));
    expect(TermsDocument::query()->whereKey($secondStatement->id)->exists())->toBeFalse();
    Storage::disk('local')->assertMissing($secondStatement->path);
});
