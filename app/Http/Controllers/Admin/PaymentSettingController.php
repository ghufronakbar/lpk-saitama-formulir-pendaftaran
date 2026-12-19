<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PaymentAccountRequest;
use App\Http\Requests\Admin\UpdatePaymentSettingRequest;
use App\Models\PaymentAccount;
use App\Models\PaymentSetting;
use App\Presenters\PaymentPresenter;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pengelolaan dinamis kontak pembayaran, biaya pendaftaran, instruksi, dan daftar rekening bank.
 */
class PaymentSettingController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/payment/edit', PaymentPresenter::forAdmin());
    }

    public function updateSettings(UpdatePaymentSettingRequest $request): RedirectResponse
    {
        $setting = PaymentSetting::query()->first() ?? new PaymentSetting;
        $setting->fill($request->validated());
        $setting->updated_by = $request->user()?->id;
        $setting->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan biaya dan kontak pembayaran disimpan.']);

        return to_route('dashboard.payment.edit');
    }

    public function storeAccount(PaymentAccountRequest $request): RedirectResponse
    {
        PaymentAccount::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Rekening pembayaran ditambahkan.']);

        return to_route('dashboard.payment.edit');
    }

    public function updateAccount(PaymentAccountRequest $request, PaymentAccount $account): RedirectResponse
    {
        $account->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Rekening {$account->bank_name} diperbarui."]);

        return to_route('dashboard.payment.edit');
    }

    public function destroyAccount(PaymentAccount $account): RedirectResponse
    {
        $bankName = $account->bank_name;
        $account->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Rekening {$bankName} dihapus."]);

        return to_route('dashboard.payment.edit');
    }
}
