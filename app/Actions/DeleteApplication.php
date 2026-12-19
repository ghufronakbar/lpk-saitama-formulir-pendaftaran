<?php

namespace App\Actions;

use App\Models\Application;
use App\Services\DocumentStorage;
use Illuminate\Support\Facades\DB;

/**
 * Hapus permanen satu pendaftaran beserta berkas dan riwayat statusnya.
 */
final class DeleteApplication
{
    public function __construct(private readonly DocumentStorage $storage) {}

    public function handle(Application $application): void
    {
        /** @var list<string> $paths */
        $paths = DB::transaction(function () use ($application): array {
            $paths = $application->documents()->pluck('path')->all();
            $application->delete();

            return $paths;
        });

        $this->storage->deleteAll($application, $paths);
    }
}
