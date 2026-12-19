<?php

namespace App\Presenters;

use App\Models\Batch;

/**
 * Format data angkatan pendaftaran untuk landing page, formulir, dan dashboard admin.
 */
final class BatchPresenter
{
    /**
     * Angkatan yang sedang dibuka untuk pendaftaran peserta.
     *
     * @return list<array{id: int, name: string, period_label: string|null, description: string|null, full_label: string}>
     */
    public static function openForPublic(): array
    {
        return array_values(
            Batch::query()
                ->open()
                ->ordered()
                ->get()
                ->map(fn (Batch $batch) => [
                    'id' => $batch->id,
                    'name' => $batch->name,
                    'period_label' => $batch->period_label,
                    'description' => $batch->description,
                    'full_label' => $batch->fullLabel(),
                ])
                ->all(),
        );
    }

    /**
     * Semua angkatan (beserta jumlah pendaftar) untuk pengelolaan di dashboard admin.
     *
     * @return list<array{
     *     id: int,
     *     name: string,
     *     period_label: string|null,
     *     description: string|null,
     *     full_label: string,
     *     is_open: bool,
     *     sort_order: int,
     *     applications_count: int
     * }>
     */
    public static function allForAdmin(): array
    {
        return array_values(
            Batch::query()
                ->withCount('applications')
                ->ordered()
                ->get()
                ->map(fn (Batch $batch) => [
                    'id' => $batch->id,
                    'name' => $batch->name,
                    'period_label' => $batch->period_label,
                    'description' => $batch->description,
                    'full_label' => $batch->fullLabel(),
                    'is_open' => $batch->is_open,
                    'sort_order' => $batch->sort_order,
                    'applications_count' => (int) ($batch->applications_count ?? 0),
                ])
                ->all(),
        );
    }
}
