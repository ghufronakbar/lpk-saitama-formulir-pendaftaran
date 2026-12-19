<?php

namespace App\Http\Controllers\Registration;

use App\Http\Controllers\Controller;
use App\Support\Region;
use Illuminate\Http\JsonResponse;

/**
 * Daftar wilayah Indonesia berjenjang untuk dropdown alamat formulir publik.
 */
class RegionController extends Controller
{
    public function __invoke(?string $code = null): JsonResponse
    {
        $items = Region::children($code);
        abort_if($items === null, 404);

        return response()
            ->json($items)
            ->header('Cache-Control', 'public, max-age='.Region::CACHE_SECONDS);
    }
}
