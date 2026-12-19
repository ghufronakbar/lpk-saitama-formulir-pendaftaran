<?php

namespace App\Http\Controllers\Admin;

use App\Actions\DeleteApplication;
use App\Enums\ApplicationStatus;
use App\Enums\Gender;
use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Batch;
use App\Presenters\AdminApplicationPresenter;
use App\Support\ApplicationFilters;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Daftar, detail, & hapus pendaftar Program IM Japan.
 */
class ApplicationController extends Controller
{
    private const LIST_QUERY_KEY = 'dashboard.applications.query';

    public function index(Request $request): Response
    {
        $filters = ApplicationFilters::fromRequest($request);
        $request->session()->put(self::LIST_QUERY_KEY, Arr::except($request->query(), 'page'));

        $applications = $filters->apply(Application::query()->with(['batch', 'city', 'province']))
            ->paginate(ApplicationFilters::PER_PAGE)
            ->withQueryString()
            ->through(AdminApplicationPresenter::row(...));

        $batchOptions = array_values(
            Batch::query()
                ->ordered()
                ->get()
                ->map(fn (Batch $batch) => [
                    'value' => (string) $batch->id,
                    'label' => $batch->fullLabel().($batch->is_open ? '' : ' (ditutup)'),
                ])
                ->all(),
        );

        return Inertia::render('admin/applications/index', [
            'applications' => $applications,
            'filters' => $filters->toArray(),
            'filtered' => $filters->isFiltered(),
            'options' => [
                'status' => [
                    ['value' => ApplicationFilters::STATUS_ALL, 'label' => 'Semua status'],
                    ...ApplicationStatus::options(),
                ],
                'gender' => Gender::options(),
                'batches' => $batchOptions,
            ],
        ]);
    }

    public function show(Application $application): Response
    {
        Gate::authorize('view', $application);

        return Inertia::render('admin/applications/show', AdminApplicationPresenter::detail($application));
    }

    public function destroy(Request $request, Application $application, DeleteApplication $deleteApplication): RedirectResponse
    {
        Gate::authorize('delete', $application);

        $name = $application->full_name;
        $reference = $application->referenceNumber();
        $status = $application->status->value;
        $deleteApplication->handle($application);

        Log::warning('Hapus pendaftaran', [
            'admin_id' => $request->user()?->id,
            'reference' => $reference,
            'status' => $status,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Data pendaftar {$name} dihapus."]);

        return to_route('dashboard.applications.index', $request->session()->get(self::LIST_QUERY_KEY, []));
    }
}
