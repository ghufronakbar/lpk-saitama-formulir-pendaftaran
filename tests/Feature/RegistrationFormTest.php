<?php

use App\Enums\ApplicationStatus;
use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\Batch;
use Database\Seeders\BatchSeeder;
use Database\Seeders\PaymentSeeder;
use Database\Seeders\RegionSampleSeeder;
use Database\Seeders\TermsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function validRegistrationPayload(array $overrides = []): array
{
    $healthFlags = [];

    foreach (Application::HEALTH_QUESTIONS as $q) {
        $healthFlags[$q['flag']] = false;
        $healthFlags[$q['note']] = null;
    }

    $pdf = "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << >>\n%%EOF";

    $batchId = $overrides['batch_id'] ?? Batch::query()->open()->value('id') ?? Batch::factory()->create()->id;

    return array_merge([
        'website' => '',
        'batch_id' => $batchId,
        'full_name' => 'Budi Santoso',
        'phone' => '+62 812-3456-7890',
        'email' => 'Budi.Santoso@Example.COM',
        'parent_name' => 'Slamet Santoso',
        'parent_phone' => '6281398765432',
        'parent_occupation' => 'Wiraswasta',
        'birth_place' => 'Magelang',
        'birth_date' => '2003-05-14',
        ...RegionSampleSeeder::MAGELANG,
        'address' => 'Dusun Krajan RT 02 / RW 03, Mertoyudan',
        'is_married' => false,
        'gender' => 'L',
        'religion' => 'islam',
        'blood_type' => 'O',
        'social_media' => '@budisantoso',
        'vision_status' => 'normal',
        'dominant_hand' => 'right',
        'height_cm' => 170,
        'weight_kg' => '62,5',
        'waist_cm' => 78,
        'drinks_alcohol' => false,
        'smokes' => false,
        ...$healthFlags,
        'educations' => [
            [
                'start_period' => '07/2018',
                'end_period' => '05/2021',
                'school_name' => 'SMK Negeri 1 Magelang - Teknik Mesin',
            ],
        ],
        'hobbies' => 'Lari pagi dan membaca',
        'japan_visit_history' => null,
        'motivation' => 'Ingin belajar disiplin kerja di Jepang dan membantu keluarga.',
        'work_experiences' => [
            [
                'start_period' => '08/2021',
                'end_period' => '10/2025',
                'detail' => 'PT Maju Bersama - Operator CNC',
            ],
        ],
        'emergency_contacts' => [
            [
                'name' => 'Andi Santoso',
                'relation' => 'Kakak Kandung',
                'age' => 28,
                'phone' => '+6285711223344',
            ],
        ],
        'photo' => UploadedFile::fake()->image('pas-foto-merah.jpg', 400, 600),
        'ktp' => UploadedFile::fake()->image('ktp-siswa.jpg', 800, 500),
        'kk' => UploadedFile::fake()->image('kk.jpg', 1000, 700),
        'akta' => UploadedFile::fake()->createWithContent('akta.pdf', $pdf),
        'ijazah' => [
            UploadedFile::fake()->image('ijazah-sd.jpg', 800, 1100),
            UploadedFile::fake()->image('ijazah-smp.jpg', 800, 1100),
            UploadedFile::fake()->image('ijazah-smk.jpg', 800, 1100),
        ],
        'parent_ktp' => UploadedFile::fake()->image('ktp-ortu.jpg', 800, 500),
        'payment_proof' => UploadedFile::fake()->createWithContent('bukti-transfer.pdf', $pdf),
        'terms_accepted' => true,
        'declaration_accepted' => true,
    ], $overrides);
}

test('calon peserta bisa membuka formulir dengan daftar angkatan terbuka, template, dan dropdown wilayah tanpa login', function () {
    Storage::fake('local');
    $this->seed(BatchSeeder::class);
    $this->seed(PaymentSeeder::class);
    $this->seed(TermsSeeder::class);

    $this->get(route('register.form'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('form/index')
            ->has('batches', 1)
            ->has('payment.accounts')
            ->has('terms')
            ->has('statement')
            ->has('healthQuestions', 17)
            ->has('documentTypes', 7));

    $this->getJson(route('regions'))
        ->assertOk()
        ->assertJsonFragment(['code' => '33', 'name' => 'Jawa Tengah']);

    $this->getJson(route('regions', '33'))
        ->assertOk()
        ->assertJsonFragment(['code' => '3308', 'name' => 'Kabupaten Magelang']);
});

test('pendaftaran lengkap 7 berkas (termasuk multi-file ijazah) tersimpan sesuai angkatan pilihan dan membuka halaman sukses', function () {
    Storage::fake('local');
    $this->seed(PaymentSeeder::class);
    $this->seed(TermsSeeder::class);
    $batch = Batch::factory()->create(['name' => 'Angkatan 45', 'period_label' => 'Masuk Februari 2027']);

    $response = $this->post(route('register.store'), validRegistrationPayload(['batch_id' => $batch->id]));

    $application = Application::query()->first();
    expect($application)->not->toBeNull()
        ->and($application->batch_id)->toBe($batch->id)
        ->and($application->status)->toBe(ApplicationStatus::Submitted)
        ->and($application->phone)->toBe('081234567890')
        ->and($application->parent_phone)->toBe('081398765432')
        ->and($application->email)->toBe('budi.santoso@example.com')
        ->and($application->emergency_contacts[0]['phone'])->toBe('085711223344')
        ->and($application->weight_kg)->toBe('62.5')
        ->and($application->terms_document_id)->not->toBeNull()
        // 6 berkas tunggal + 3 file ijazah = 9 file total
        ->and($application->documents)->toHaveCount(9)
        ->and($application->documents->where('type', DocumentType::Ijazah))->toHaveCount(3);

    foreach ($application->documents as $doc) {
        Storage::disk('local')->assertExists($doc->path);
    }

    $response->assertRedirect(route('register.success', $application));

    $this->get(route('register.success', $application))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('form/success')
            ->where('summary.reference', $application->referenceNumber())
            ->where('summary.batch_label', 'Angkatan 45 · Masuk Februari 2027')
            ->where('summary.full_name', 'Budi Santoso'));

    // Sesi lain tidak bisa mengakses halaman konfirmasi pendaftar ini.
    $this->flushSession();
    $this->get(route('register.success', $application))->assertNotFound();
});

test('validasi menolak angkatan yang ditutup, berkas kurang, jawaban Ya tanpa catatan, honeypot terisi, dan pas foto PDF', function () {
    Storage::fake('local');
    $closedBatch = Batch::factory()->closed()->create();

    $pdf = "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << >>\n%%EOF";

    $this->post(route('register.store'), validRegistrationPayload([
        'batch_id' => $closedBatch->id,
        'website' => 'https://spam.example',
        'has_surgery' => true,
        'surgery_note' => '',
        'photo' => UploadedFile::fake()->createWithContent('foto.pdf', $pdf),
        'ktp' => null,
        'ijazah' => [],
        'terms_accepted' => false,
    ]))->assertSessionHasErrors([
        'batch_id',
        'website',
        'surgery_note',
        'photo',
        'ktp',
        'ijazah',
        'terms_accepted',
    ]);

    expect(Application::query()->count())->toBe(0);
});
