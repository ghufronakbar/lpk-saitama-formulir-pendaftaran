<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ApplicationStatus;
use App\Enums\Gender;
use App\Enums\TemplateKind;
use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Batch;
use App\Models\PaymentAccount;
use App\Models\TermsDocument;
use App\Presenters\AdminApplicationPresenter;
use App\Support\Region;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Laravolt\Indonesia\Models\Province;

/**
 * Ringkasan /dashboard untuk admin LPK Saitama — Program Reguler / IM Japan.
 */
class DashboardController extends Controller
{
    public const DAYS = 30;

    public function __invoke(): Response
    {
        /** @var array<string, int> $byStatus */
        $byStatus = Application::query()
            ->toBase()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($total) => (int) $total)
            ->all();

        $statuses = [];

        foreach (ApplicationStatus::cases() as $status) {
            $statuses[$status->value] = $byStatus[$status->value] ?? 0;
        }

        $activeAccounts = PaymentAccount::query()->active()->get();
        $hasPlaceholderAccount = $activeAccounts->isEmpty()
            || $activeAccounts->contains(fn (PaymentAccount $account) => $account->isPlaceholder());

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'total' => array_sum($statuses),
                'statuses' => $statuses,
            ],
            'alerts' => [
                'payment_needs_setup' => $hasPlaceholderAccount,
                'terms_missing' => TermsDocument::active(TemplateKind::Terms) === null,
                'no_open_batch' => ! Batch::query()->open()->exists(),
            ],
            'daily' => $this->daily(),
            'gender' => $this->genderComposition(),
            'topProvinces' => $this->topProvinces(),
            'recent' => Application::query()
                ->with(['batch', 'city', 'province'])
                ->latest('submitted_at')
                ->latest('id')
                ->limit(5)
                ->get()
                ->map(AdminApplicationPresenter::row(...))
                ->all(),
        ]);
    }

    /**
     * @return list<array{date: string, total: int}>
     */
    private function daily(): array
    {
        $today = CarbonImmutable::today();
        $start = $today->subDays(self::DAYS - 1);

        $totals = Application::query()
            ->toBase()
            ->selectRaw('date(submitted_at) as day, count(*) as total')
            ->where('submitted_at', '>=', $start)
            ->groupBy('day')
            ->pluck('total', 'day');

        $days = [];

        for ($day = $start; $day->lessThanOrEqualTo($today); $day = $day->addDay()) {
            $days[] = ['date' => $day->toDateString(), 'total' => (int) ($totals[$day->toDateString()] ?? 0)];
        }

        return $days;
    }

    /**
     * @return list<array{value: string, label: string, total: int}>
     */
    private function genderComposition(): array
    {
        $totals = Application::query()
            ->toBase()
            ->select('gender as value')
            ->selectRaw('count(*) as total')
            ->groupBy('gender')
            ->pluck('total', 'value');

        return array_map(fn (Gender $case) => [
            'value' => $case->value,
            'label' => $case->label(),
            'total' => (int) ($totals[$case->value] ?? 0),
        ], Gender::cases());
    }

    /**
     * @return list<array{value: string, label: string, total: int}>
     */
    private function topProvinces(): array
    {
        $rows = Application::query()
            ->toBase()
            ->select('province_code', DB::raw('count(*) as total'))
            ->whereNotNull('province_code')
            ->groupBy('province_code')
            ->orderByDesc('total')
            ->limit(6)
            ->get();

        if ($rows->isEmpty()) {
            return [];
        }

        $codes = $rows->pluck('province_code')->all();
        $names = Province::query()
            ->whereIn('code', $codes)
            ->pluck('name', 'code');

        return array_values($rows->map(fn ($row) => [
            'value' => (string) $row->province_code,
            'label' => Region::format((string) ($names[$row->province_code] ?? $row->province_code)),
            'total' => (int) $row->total,
        ])->all());
    }
}
