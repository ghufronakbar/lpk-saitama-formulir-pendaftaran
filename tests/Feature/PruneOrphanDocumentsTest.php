<?php

use App\Enums\DocumentType;
use App\Models\Application;
use Illuminate\Support\Facades\Storage;

test('app:prune-orphan-documents hanya menghapus file yatim yang sudah melewati batas usia', function () {
    Storage::fake('local');

    $application = Application::factory()->create();
    $tracked = "berkas/{$application->ulid}/photo-valid.jpg";
    $orphan = 'berkas/orphan-dir/file-yatim.jpg';

    Storage::disk('local')->put($tracked, 'valid');
    Storage::disk('local')->put($orphan, 'yatim');

    $application->documents()->create([
        'type' => DocumentType::Photo,
        'path' => $tracked,
        'original_name' => 'valid.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 5,
    ]);

    $this->artisan('app:prune-orphan-documents', ['--min-age' => 0])
        ->assertSuccessful();

    Storage::disk('local')->assertExists($tracked);
    Storage::disk('local')->assertMissing($orphan);
});
