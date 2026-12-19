<?php

namespace Database\Seeders;

use App\Enums\TemplateKind;
use App\Models\TermsDocument;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Menyalin template PDF resmi LPK Saitama bawaan ke storage privat (idempoten):
 * 1. Syarat dan Ketentuan Siswa LPK Saitama
 * 2. Surat Pernyataan Siswa Baru LPK Saitama
 */
class TermsSeeder extends Seeder
{
    public const TERMS_SOURCE_FILE = 'database/seeders/files/syarat-dan-ketentuan-lpk-saitama.pdf';

    public const STATEMENT_SOURCE_FILE = 'database/seeders/files/surat-pernyataan-siswa-baru.pdf';

    public function run(): void
    {
        $this->seedKind(
            TemplateKind::Terms,
            self::TERMS_SOURCE_FILE,
            'Syarat dan Ketentuan Siswa LPK Saitama',
            'Syarat dan Ketentuan (Terms and Conditions) Siswa LPK Saitama.pdf',
        );

        $this->seedKind(
            TemplateKind::Statement,
            self::STATEMENT_SOURCE_FILE,
            'Surat Pernyataan Siswa Baru LPK Saitama',
            '5. SURAT PERNYATAAN SISWA BARU.pdf',
        );
    }

    private function seedKind(TemplateKind $kind, string $relativePath, string $title, string $originalName): void
    {
        if (TermsDocument::query()->where('kind', $kind->value)->exists()) {
            return;
        }

        $source = base_path($relativePath);

        if (! is_file($source)) {
            throw new RuntimeException("File PDF bawaan tidak ditemukan di {$relativePath}");
        }

        $contents = (string) file_get_contents($source);
        $path = 'terms/'.Str::lower((string) Str::ulid()).'.pdf';

        Storage::disk('local')->put($path, $contents);

        TermsDocument::query()->create([
            'kind' => $kind,
            'title' => $title,
            'version_label' => 'v1.0',
            'path' => $path,
            'original_name' => $originalName,
            'mime' => 'application/pdf',
            'size_bytes' => strlen($contents),
            'is_active' => true,
        ]);

        $this->command?->info("Dokumen {$kind->label()} awal berhasil dipasang.");
    }
}
