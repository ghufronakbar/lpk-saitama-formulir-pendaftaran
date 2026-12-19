<?php

namespace App\Services;

use App\Enums\TemplateKind;
use App\Models\TermsDocument;
use App\Models\User;
use finfo;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

/**
 * Penyimpanan & penyajian file PDF resmi dinamis LPK Saitama
 * (Syarat & Ketentuan Siswa dan Surat Pernyataan Siswa Baru).
 */
final class TermsStorage
{
    public const MAX_KILOBYTES = 10_240;

    public function disk(): Filesystem
    {
        return Storage::disk('local');
    }

    /**
     * Unggah versi PDF baru untuk jenis dokumen tertentu dan jadikan aktif.
     *
     * @throws ValidationException
     */
    public function storeNewVersion(
        UploadedFile $file,
        TemplateKind $kind,
        string $title,
        ?string $versionLabel,
        User $admin,
    ): TermsDocument {
        $realPath = (string) $file->getRealPath();
        $mime = (string) (new finfo(FILEINFO_MIME_TYPE))->file($realPath);
        $contents = DocumentStorage::validatePdfFile($realPath, $mime, 'file');

        $path = sprintf('terms/%s.pdf', Str::lower((string) Str::ulid()));

        if (! $this->disk()->put($path, $contents)) {
            throw ValidationException::withMessages(['file' => 'File PDF gagal disimpan. Coba lagi beberapa saat lagi.']);
        }

        try {
            return DB::transaction(function () use ($path, $contents, $file, $kind, $title, $versionLabel, $admin) {
                TermsDocument::query()
                    ->where('kind', $kind->value)
                    ->where('is_active', true)
                    ->update(['is_active' => false]);

                $document = new TermsDocument([
                    'kind' => $kind,
                    'title' => $title,
                    'version_label' => $versionLabel,
                    'path' => $path,
                    'original_name' => self::cleanFilename($file->getClientOriginalName(), $kind),
                    'mime' => DocumentStorage::PDF_MIME,
                    'size_bytes' => strlen($contents),
                    'is_active' => true,
                ]);
                $document->uploaded_by = $admin->id;
                $document->save();

                return $document;
            });
        } catch (Throwable $exception) {
            $this->disk()->delete($path);

            throw $exception;
        }
    }

    public function activate(TermsDocument $document): void
    {
        DB::transaction(function () use ($document) {
            TermsDocument::query()
                ->where('kind', $document->kind->value)
                ->where('is_active', true)
                ->update(['is_active' => false]);

            $document->forceFill(['is_active' => true])->save();
        });
    }

    public function delete(TermsDocument $document): void
    {
        $path = $document->path;
        $document->delete();
        $this->disk()->delete($path);
    }

    public function response(TermsDocument $document, bool $download = false): StreamedResponse
    {
        abort_unless($this->disk()->exists($document->path), 404);

        return $this->disk()->response(
            $document->path,
            $document->original_name,
            [
                'Content-Type' => $document->mime,
                'X-Content-Type-Options' => 'nosniff',
                'X-Frame-Options' => 'SAMEORIGIN',
                'Content-Security-Policy' => "frame-ancestors 'self'",
                'Cache-Control' => 'public, max-age=300',
            ],
            $download ? 'attachment' : 'inline',
        );
    }

    private static function cleanFilename(string $name, TemplateKind $kind): string
    {
        $base = pathinfo($name, PATHINFO_FILENAME);
        $base = trim((string) preg_replace('/[^\pL\pN ._()-]+/u', '-', $base), ' .-');
        $base = Str::limit($base, 120, '');

        $fallback = $kind === TemplateKind::Statement ? 'surat-pernyataan-siswa-baru' : 'syarat-dan-ketentuan';

        return ($base === '' ? $fallback : $base).'.pdf';
    }
}
