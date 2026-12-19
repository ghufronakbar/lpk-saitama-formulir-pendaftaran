<?php

namespace App\Http\Controllers;

use App\Enums\TemplateKind;
use App\Models\TermsDocument;
use App\Services\TermsStorage;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Menyajikan file PDF resmi dinamis (Syarat & Ketentuan dan Surat Pernyataan Siswa Baru)
 * secara inline untuk preview atau unduh.
 */
class TermsFileController extends Controller
{
    public function terms(Request $request, TermsStorage $storage): StreamedResponse
    {
        return $this->serve($request, $storage, TemplateKind::Terms);
    }

    public function statement(Request $request, TermsStorage $storage): StreamedResponse
    {
        return $this->serve($request, $storage, TemplateKind::Statement);
    }

    private function serve(Request $request, TermsStorage $storage, TemplateKind $kind): StreamedResponse
    {
        $document = TermsDocument::active($kind);
        abort_if($document === null, 404);

        return $storage->response($document, $request->boolean('download'));
    }
}
