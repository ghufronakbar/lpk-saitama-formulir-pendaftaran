<?php

namespace App\Http\Controllers\Registration;

use App\Enums\ApplicationStatus;
use App\Enums\BloodType;
use App\Enums\DocumentType;
use App\Enums\DominantHand;
use App\Enums\Gender;
use App\Enums\Religion;
use App\Enums\TemplateKind;
use App\Enums\VisionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreApplicationRequest;
use App\Models\Application;
use App\Models\TermsDocument;
use App\Presenters\BatchPresenter;
use App\Presenters\PaymentPresenter;
use App\Presenters\TermsPresenter;
use App\Services\DocumentStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/**
 * Formulir pendaftaran publik Program Reguler / IM Japan (tanpa akun peserta).
 */
class RegistrationController extends Controller
{
    private const SESSION_SUBMITTED_KEY = 'submitted_application_ulids';

    public function create(): Response
    {
        $payment = PaymentPresenter::forPublic();
        $documentTypes = [];

        foreach (DocumentType::cases() as $type) {
            $documentTypes[$type->value] = $type->toMeta();
        }

        return Inertia::render('form/index', [
            'contact' => [
                'whatsapp' => $payment['whatsapp_number'],
                'address' => config('lpk.address'),
                'maps_url' => config('lpk.maps_url'),
                'links' => config('lpk.links'),
            ],
            'batches' => BatchPresenter::openForPublic(),
            'payment' => $payment,
            'terms' => TermsPresenter::activeForPublic(TemplateKind::Terms),
            'statement' => TermsPresenter::activeForPublic(TemplateKind::Statement),
            'options' => [
                'gender' => Gender::options(),
                'religion' => Religion::options(),
                'blood_type' => BloodType::options(),
                'vision_status' => VisionStatus::options(),
                'dominant_hand' => DominantHand::options(),
            ],
            'healthQuestions' => Application::HEALTH_QUESTIONS,
            'documentTypes' => $documentTypes,
        ])->withViewData([
            'meta' => [
                'title' => 'Formulir Pendaftaran IM Japan - '.config('app.name'),
                'robots' => 'index, follow',
            ],
        ]);
    }

    public function store(StoreApplicationRequest $request, DocumentStorage $storage): RedirectResponse
    {
        $validated = $request->validated();
        $now = now();
        $activeTerms = TermsDocument::active(TemplateKind::Terms);

        $singleUploads = [
            [DocumentType::Photo, $request->file('photo'), 'photo'],
            [DocumentType::Ktp, $request->file('ktp'), 'ktp'],
            [DocumentType::Kk, $request->file('kk'), 'kk'],
            [DocumentType::Akta, $request->file('akta'), 'akta'],
            [DocumentType::ParentKtp, $request->file('parent_ktp'), 'parent_ktp'],
            [DocumentType::PaymentProof, $request->file('payment_proof'), 'payment_proof'],
        ];

        $ijazahFiles = $request->file('ijazah');
        /** @var list<UploadedFile> $ijazahList */
        $ijazahList = is_array($ijazahFiles)
            ? array_values($ijazahFiles)
            : ($ijazahFiles instanceof UploadedFile ? [$ijazahFiles] : []);

        $storedPaths = [];

        try {
            $application = DB::transaction(function () use ($validated, $now, $activeTerms, $singleUploads, $ijazahList, $storage, &$storedPaths): Application {
                $attributes = Arr::except($validated, [
                    'website',
                    'photo',
                    'ktp',
                    'kk',
                    'akta',
                    'ijazah',
                    'parent_ktp',
                    'payment_proof',
                    'terms_accepted',
                    'declaration_accepted',
                ]);

                $application = new Application($attributes);
                $application->forceFill([
                    'status' => ApplicationStatus::Submitted,
                    'submitted_at' => $now,
                    'status_changed_at' => $now,
                    'terms_document_id' => $activeTerms?->id,
                    'terms_accepted_at' => $now,
                    'declaration_accepted_at' => $now,
                ])->save();

                foreach ($singleUploads as [$type, $file, $fieldName]) {
                    if ($file instanceof UploadedFile) {
                        $meta = $storage->prepareAndStore($application, $type, $file, $fieldName);
                        $storedPaths[] = $meta['path'];
                        $application->documents()->create($meta);
                    }
                }

                foreach ($ijazahList as $index => $file) {
                    $meta = $storage->prepareAndStore($application, DocumentType::Ijazah, $file, "ijazah.{$index}");
                    $storedPaths[] = $meta['path'];
                    $application->documents()->create($meta);
                }

                $application->statusLogs()->create([
                    'from_status' => null,
                    'to_status' => ApplicationStatus::Submitted,
                    'changed_by' => null,
                    'note' => 'Formulir pendaftaran dikirim oleh peserta.',
                ]);

                return $application;
            });
        } catch (Throwable $exception) {
            $storage->deletePaths($storedPaths);

            throw $exception;
        }

        $submitted = array_values(array_unique([
            ...$request->session()->get(self::SESSION_SUBMITTED_KEY, []),
            $application->ulid,
        ]));
        $request->session()->put(self::SESSION_SUBMITTED_KEY, array_slice($submitted, -10));

        return to_route('register.success', ['application' => $application->ulid]);
    }

    public function success(Request $request, Application $application): Response
    {
        $submitted = $request->session()->get(self::SESSION_SUBMITTED_KEY, []);
        $allowed = ($request->user()?->isAdmin() ?? false)
            || in_array($application->ulid, is_array($submitted) ? $submitted : [], true);

        abort_unless($allowed, 404);

        $application->loadMissing('batch');
        $payment = PaymentPresenter::forPublic();

        return Inertia::render('form/success', [
            'contact' => [
                'whatsapp' => $payment['whatsapp_number'],
                'address' => config('lpk.address'),
                'maps_url' => config('lpk.maps_url'),
                'links' => config('lpk.links'),
            ],
            'payment' => $payment,
            'terms' => TermsPresenter::activeForPublic(TemplateKind::Terms),
            'statement' => TermsPresenter::activeForPublic(TemplateKind::Statement),
            'summary' => [
                'reference' => $application->referenceNumber(),
                'batch_label' => $application->batch?->fullLabel(),
                'full_name' => $application->full_name,
                'phone' => $application->phone,
                'email' => $application->email,
                'submitted_at' => $application->submitted_at->toIso8601String(),
                'status_label' => $application->status->label(),
            ],
        ])->withViewData([
            'meta' => [
                'title' => 'Pendaftaran Diterima - '.config('app.name'),
                'robots' => 'noindex, nofollow',
            ],
        ]);
    }
}
