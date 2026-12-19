<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateStatusRequest;
use App\Models\Application;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Ubah status verifikasi pendaftar dan catat log riwayatnya.
 */
class ApplicationStatusController extends Controller
{
    public function __invoke(UpdateStatusRequest $request, Application $application): RedirectResponse
    {
        $to = $request->targetStatus();

        DB::transaction(function () use ($request, $application, $to) {
            $locked = Application::query()->whereKey($application->id)->lockForUpdate()->firstOrFail();
            $from = $locked->status;

            if (! $from->canTransitionTo($to)) {
                throw ValidationException::withMessages(['status' => $request->transitionMessage($from, $to)]);
            }

            $locked->forceFill([
                'status' => $to,
                'status_changed_at' => now(),
            ])->save();

            $locked->statusLogs()->create([
                'from_status' => $from,
                'to_status' => $to,
                'changed_by' => $request->user()?->id,
                'note' => $request->note(),
            ]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => "Status diubah menjadi {$to->label()}."]);

        return to_route('dashboard.applications.show', $application);
    }
}
