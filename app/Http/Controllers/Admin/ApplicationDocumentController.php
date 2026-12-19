<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DocumentType;
use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Services\DocumentStorage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Pratinjau/unduh berkas pendaftar oleh admin (mendukung berkas tunggal maupun multi-file ijazah).
 */
class ApplicationDocumentController extends Controller
{
    public function __construct(private readonly DocumentStorage $storage) {}

    public function __invoke(Request $request, Application $application, ApplicationDocument $document): StreamedResponse
    {
        Gate::authorize('view', $application);
        abort_unless($document->application_id === $application->id, 404);

        return $this->storage->response(
            $document,
            self::downloadName($application, $document->type, $document->id, pathinfo($document->path, PATHINFO_EXTENSION)),
            $request->boolean('download'),
        );
    }

    public static function downloadName(Application $application, DocumentType $type, int $id, string $extension): string
    {
        $name = Str::upper(Str::slug($application->full_name)) ?: 'PESERTA';
        $suffix = $type->allowsMultiple() ? "-{$id}" : '';

        return Str::limit($name, 55, '').'-'.Str::upper($type->value).$suffix.'.'.$extension;
    }
}
