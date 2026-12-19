<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BatchRequest;
use App\Models\Batch;
use App\Presenters\BatchPresenter;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pengelolaan Angkatan pendaftaran oleh admin (tambah, ubah, buka/tutup, hapus).
 */
class BatchController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/batches/index', [
            'batches' => BatchPresenter::allForAdmin(),
        ]);
    }

    public function store(BatchRequest $request): RedirectResponse
    {
        $batch = Batch::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Angkatan \"{$batch->name}\" ditambahkan."]);

        return to_route('dashboard.batches.index');
    }

    public function update(BatchRequest $request, Batch $batch): RedirectResponse
    {
        $batch->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Angkatan \"{$batch->name}\" diperbarui."]);

        return to_route('dashboard.batches.index');
    }

    public function toggle(Batch $batch): RedirectResponse
    {
        $batch->forceFill(['is_open' => ! $batch->is_open])->save();

        $state = $batch->is_open ? 'dibuka' : 'ditutup';
        Inertia::flash('toast', ['type' => 'success', 'message' => "Pendaftaran {$batch->name} {$state}."]);

        return to_route('dashboard.batches.index');
    }

    public function destroy(Batch $batch): RedirectResponse
    {
        if ($batch->applications()->exists()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Angkatan \"{$batch->name}\" sudah memiliki pendaftar dan tidak bisa dihapus. Tutup pendaftarannya saja.",
            ]);

            return to_route('dashboard.batches.index');
        }

        $name = $batch->name;
        $batch->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Angkatan \"{$name}\" dihapus."]);

        return to_route('dashboard.batches.index');
    }
}
