<?php

namespace App\Services;

use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\ApplicationDocument;
use finfo;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Exceptions\ImageException;
use Intervention\Image\Format;
use Intervention\Image\ImageManager;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Validasi, sanitasi, penyimpanan, dan penyajian berkas pendaftar (Pas Foto & Bukti Transfer).
 *
 * - Gambar di-decode lalu di-encode ulang ke JPEG (strip EXIF/GPS & konten sisipan).
 * - PDF diperiksa magic bytes & heuristik konten aktif sebelum disimpan.
 * - Semua file berada di disk `local` (`storage/app/private`), hanya disajikan ke admin.
 */
final class DocumentStorage
{
    /** Batas ukuran upload (KB), lebih kecil dari upload_max_filesize PHP. */
    public const MAX_KILOBYTES = 5120;

    /** Sisi terpanjang gambar yang disimpan. */
    public const MAX_SIDE = 2000;

    public const JPEG_QUALITY = 82;

    private const MAX_INPUT_SIDE = 10_000;

    private const MAX_INPUT_PIXELS = 40_000_000;

    /** Nama PDF yang menandakan konten aktif (skrip, peluncuran aplikasi, file sisipan). */
    private const PDF_ACTIVE_CONTENT = '/\/(?:JavaScript|JS|Launch|EmbeddedFiles?|RichMedia)(?![A-Za-z0-9])/';

    /** Batas total hasil dekompresi stream PDF yang diperiksa (anti zip bomb). */
    private const PDF_INFLATE_BUDGET = 30 * 1024 * 1024;

    public const IMAGE_MIMES = ['image/jpeg', 'image/png'];

    public const PDF_MIME = 'application/pdf';

    public function disk(): Filesystem
    {
        return Storage::disk('local');
    }

    /**
     * Proses dan simpan berkas pendaftar ke disk privat, lalu kembalikan data
     * untuk dicatat ke tabel `application_documents`.
     *
     * @return array{type: DocumentType, path: string, original_name: string, mime: string, size_bytes: int}
     *
     * @throws ValidationException
     */
    public function prepareAndStore(Application $application, DocumentType $type, UploadedFile $file, string $fieldName): array
    {
        $realPath = (string) $file->getRealPath();
        $mime = (string) (new finfo(FILEINFO_MIME_TYPE))->file($realPath);

        if (in_array($mime, self::IMAGE_MIMES, true)) {
            $contents = $this->reencodeImage($realPath, $fieldName);
            $storedMime = 'image/jpeg';
            $extension = 'jpg';
        } elseif ($type->allowsPdf() && $mime === self::PDF_MIME) {
            $contents = self::validatePdfFile($realPath, $mime, $fieldName);
            $storedMime = self::PDF_MIME;
            $extension = 'pdf';
        } else {
            $allowed = $type->allowsPdf() ? 'JPG, PNG, atau PDF' : 'JPG atau PNG';

            throw ValidationException::withMessages([
                $fieldName => "Format {$type->label()} harus {$allowed}.",
            ]);
        }

        $path = sprintf('berkas/%s/%s-%s.%s', $application->ulid, $type->value, Str::lower((string) Str::ulid()), $extension);

        if (! $this->disk()->put($path, $contents)) {
            throw ValidationException::withMessages([
                $fieldName => 'Berkas gagal disimpan. Coba kirim ulang beberapa saat lagi.',
            ]);
        }

        return [
            'type' => $type,
            'path' => $path,
            'original_name' => self::cleanName($file->getClientOriginalName(), $type, $extension),
            'mime' => $storedMime,
            'size_bytes' => strlen($contents),
        ];
    }

    /**
     * Hapus semua file milik satu pendaftaran.
     *
     * @param  list<string>  $paths
     */
    public function deleteAll(Application $application, array $paths): void
    {
        if ($paths !== []) {
            $this->disk()->delete($paths);
        }

        $this->disk()->deleteDirectory('berkas/'.$application->ulid);
    }

    /**
     * Hapus path tertentu (dipakai rollback saat transaksi gagal).
     *
     * @param  list<string>  $paths
     */
    public function deletePaths(array $paths): void
    {
        if ($paths !== []) {
            $this->disk()->delete($paths);
        }
    }

    public function response(ApplicationDocument $document, string $downloadName, bool $download = false): StreamedResponse
    {
        abort_unless($this->disk()->exists($document->path), 404);

        return $this->disk()->response(
            $document->path,
            $downloadName,
            [
                'Content-Type' => $document->mime,
                'X-Content-Type-Options' => 'nosniff',
                'Cache-Control' => 'private, no-store',
                'Content-Security-Policy' => "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; object-src 'self'",
            ],
            $download ? 'attachment' : 'inline',
        );
    }

    private function reencodeImage(string $path, string $fieldName): string
    {
        $size = @getimagesize($path);

        if ($size === false || $size[0] < 1 || $size[1] < 1) {
            throw ValidationException::withMessages([$fieldName => 'Gambar rusak atau tidak bisa dibaca. Coba unggah ulang.']);
        }

        if ($size[0] > self::MAX_INPUT_SIDE || $size[1] > self::MAX_INPUT_SIDE || $size[0] * $size[1] > self::MAX_INPUT_PIXELS) {
            throw ValidationException::withMessages([$fieldName => 'Resolusi gambar terlalu besar. Coba foto ulang dengan kamera biasa.']);
        }

        try {
            $image = ImageManager::usingDriver(GdDriver::class, autoOrientation: true, decodeAnimation: false, strip: true)
                ->decodePath($path);

            return $image->scaleDown(self::MAX_SIDE, self::MAX_SIDE)
                ->encodeUsingFormat(Format::JPEG, quality: self::JPEG_QUALITY, strip: true)
                ->toString();
        } catch (ImageException) {
            throw ValidationException::withMessages([$fieldName => 'Gambar rusak atau tidak bisa dibaca. Coba unggah ulang.']);
        }
    }

    /**
     * Pastikan file benar-benar PDF dan tidak berisi konten aktif.
     *
     * @throws ValidationException
     */
    public static function validatePdfFile(string $path, string $mime, string $fieldName = 'file'): string
    {
        $contents = (string) file_get_contents($path);

        if ($mime !== self::PDF_MIME || ! str_starts_with($contents, '%PDF-')) {
            throw ValidationException::withMessages([$fieldName => 'File harus berformat PDF yang valid.']);
        }

        if (self::containsActiveContent($contents)) {
            throw ValidationException::withMessages([
                $fieldName => 'PDF ini berisi skrip atau file sisipan sehingga tidak bisa diterima.',
            ]);
        }

        return $contents;
    }

    public static function containsActiveContent(string $pdf): bool
    {
        if (preg_match(self::PDF_ACTIVE_CONTENT, self::decodeNames($pdf)) === 1) {
            return true;
        }

        $budget = self::PDF_INFLATE_BUDGET;
        preg_match_all('/stream\r?\n(.*?)\r?\n?endstream/s', $pdf, $matches);

        foreach ($matches[1] as $stream) {
            if ($budget <= 0) {
                break;
            }

            $inflated = @zlib_decode($stream, $budget);

            if ($inflated === false) {
                continue;
            }

            $budget -= strlen($inflated);

            if (preg_match(self::PDF_ACTIVE_CONTENT, self::decodeNames($inflated)) === 1) {
                return true;
            }
        }

        return false;
    }

    private static function decodeNames(string $pdf): string
    {
        return (string) preg_replace_callback(
            '/\/[^\s\/\[\]<>(){}%]*#[0-9A-Fa-f]{2}[^\s\/\[\]<>(){}%]*/',
            fn (array $match) => (string) preg_replace_callback(
                '/#([0-9A-Fa-f]{2})/',
                fn (array $hex) => chr((int) hexdec($hex[1])),
                $match[0],
            ),
            $pdf,
        );
    }

    private static function cleanName(string $name, DocumentType $type, string $extension): string
    {
        $base = pathinfo($name, PATHINFO_FILENAME);
        $base = trim((string) preg_replace('/[^\pL\pN ._()-]+/u', '-', $base), ' .-');
        $base = Str::limit($base, 80, '');

        return ($base === '' ? $type->value : $base).'.'.$extension;
    }
}
