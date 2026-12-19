<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TemplateKind;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTermsDocumentRequest;
use App\Models\TermsDocument;
use App\Models\User;
use App\Presenters\TermsPresenter;
use App\Services\TermsStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Pengelolaan dokumen PDF resmi dinamis: Syarat & Ketentuan dan Surat Pernyataan Siswa Baru.
 */
class TermsDocumentController extends Controller
{
    public function __construct(private readonly TermsStorage $storage) {}

    public function index(): Response
    {
        $documents = TermsDocument::query()
            ->with('uploadedBy')
            ->latest('id')
            ->get();

        $activeByKind = [];

        foreach (TemplateKind::cases() as $kind) {
            $active = $documents->first(fn (TermsDocument $doc) => $doc->kind === $kind && $doc->is_active);
            $activeByKind[$kind->value] = $active === null ? null : TermsPresenter::rowForAdmin($active);
        }

        return Inertia::render('admin/terms/index', [
            'kinds' => array_map(fn (TemplateKind $kind) => [
                'value' => $kind->value,
                'label' => $kind->label(),
                'default_title' => $kind->defaultTitle(),
                'description' => $kind->description(),
            ], TemplateKind::cases()),
            'activeByKind' => $activeByKind,
            'documents' => array_values($documents->map(TermsPresenter::rowForAdmin(...))->all()),
            'templatesDriveUrl' => config('lpk.links.templates_drive'),
        ]);
    }

    public function store(StoreTermsDocumentRequest $request): RedirectResponse
    {
        /** @var UploadedFile $file */
        $file = $request->file('file');
        /** @var User $admin */
        $admin = $request->user();

        $document = $this->storage->storeNewVersion(
            $file,
            $request->templateKind(),
            (string) $request->validated('title'),
            $request->validated('version_label'),
            $admin,
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$document->kind->label()} \"{$document->title}\" berhasil diunggah dan diaktifkan.",
        ]);

        return to_route('dashboard.terms.index');
    }

    public function activate(TermsDocument $termsDocument): RedirectResponse
    {
        $this->storage->activate($termsDocument);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "\"{$termsDocument->title}\" diaktifkan sebagai {$termsDocument->kind->label()} utama.",
        ]);

        return to_route('dashboard.terms.index');
    }

    public function destroy(TermsDocument $termsDocument): RedirectResponse
    {
        if ($termsDocument->is_active) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Dokumen yang sedang aktif tidak bisa dihapus. Aktifkan atau unggah versi lain terlebih dahulu.',
            ]);

            return to_route('dashboard.terms.index');
        }

        $title = $termsDocument->title;
        $this->storage->delete($termsDocument);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Arsip dokumen \"{$title}\" dihapus."]);

        return to_route('dashboard.terms.index');
    }

    public function file(Request $request, TermsDocument $termsDocument): StreamedResponse
    {
        return $this->storage->response($termsDocument, $request->boolean('download'));
    }
}
