<?php

namespace App\Http\Middleware;

use App\Models\PaymentSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $whatsapp = config('lpk.whatsapp');

        if (Schema::hasTable('payment_settings')) {
            $whatsapp = PaymentSetting::current()->whatsapp_number;
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user()?->only(['id', 'name', 'email', 'phone', 'role']),
            ],
            'lpk' => [
                'name' => config('lpk.name'),
                'legalName' => config('lpk.legal_name'),
                'whatsapp' => $whatsapp,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
