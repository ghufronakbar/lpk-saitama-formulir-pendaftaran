<?php

namespace App\Presenters;

use App\Models\PaymentAccount;
use App\Models\PaymentSetting;
use App\Support\PhoneNumber;

/**
 * Format data pembayaran & kontak dinamis untuk landing page, formulir, dan dashboard admin.
 */
final class PaymentPresenter
{
    /**
     * Data pembayaran untuk pengunjung publik (landing page, formulir, halaman sukses).
     * Hanya menyertakan rekening yang aktif.
     *
     * @return array{
     *     registration_fee: int,
     *     payment_instructions: string,
     *     whatsapp_number: string,
     *     whatsapp_formatted: string,
     *     whatsapp_name: string,
     *     whatsapp_message_template: string,
     *     accounts: list<array{id: int, bank_name: string, account_number: string, account_holder: string, notes: string|null, is_placeholder: bool}>
     * }
     */
    public static function forPublic(): array
    {
        $setting = PaymentSetting::current();
        $accounts = PaymentAccount::query()
            ->active()
            ->ordered()
            ->get();

        return [
            'registration_fee' => $setting->registration_fee,
            'payment_instructions' => (string) ($setting->payment_instructions ?? ''),
            'whatsapp_number' => $setting->whatsapp_number,
            'whatsapp_formatted' => PhoneNumber::format($setting->whatsapp_number),
            'whatsapp_name' => $setting->whatsapp_name,
            'whatsapp_message_template' => (string) ($setting->whatsapp_message_template ?? PaymentSetting::DEFAULT_WHATSAPP_TEMPLATE),
            'accounts' => array_values($accounts->map(fn (PaymentAccount $account) => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'account_number' => $account->account_number,
                'account_holder' => $account->account_holder,
                'notes' => $account->notes,
                'is_placeholder' => $account->isPlaceholder(),
            ])->all()),
        ];
    }

    /**
     * Data pembayaran lengkap untuk halaman pengelolaan admin.
     *
     * @return array{
     *     setting: array{
     *         registration_fee: int,
     *         payment_instructions: string,
     *         whatsapp_number: string,
     *         whatsapp_name: string,
     *         whatsapp_message_template: string,
     *         updated_at: string|null,
     *     },
     *     accounts: list<array{
     *         id: int,
     *         bank_name: string,
     *         account_number: string,
     *         account_holder: string,
     *         notes: string|null,
     *         is_active: bool,
     *         sort_order: int,
     *         is_placeholder: bool,
     *     }>,
     *     has_placeholder_account: bool
     * }
     */
    public static function forAdmin(): array
    {
        $setting = PaymentSetting::current();
        $accounts = PaymentAccount::query()->ordered()->get();

        return [
            'setting' => [
                'registration_fee' => $setting->registration_fee,
                'payment_instructions' => (string) ($setting->payment_instructions ?? ''),
                'whatsapp_number' => $setting->whatsapp_number,
                'whatsapp_name' => $setting->whatsapp_name,
                'whatsapp_message_template' => (string) ($setting->whatsapp_message_template ?? PaymentSetting::DEFAULT_WHATSAPP_TEMPLATE),
                'updated_at' => $setting->updated_at?->toIso8601String(),
            ],
            'accounts' => array_values($accounts->map(fn (PaymentAccount $account) => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'account_number' => $account->account_number,
                'account_holder' => $account->account_holder,
                'notes' => $account->notes,
                'is_active' => $account->is_active,
                'sort_order' => $account->sort_order,
                'is_placeholder' => $account->isPlaceholder(),
            ])->all()),
            'has_placeholder_account' => $accounts->contains(fn (PaymentAccount $account) => $account->is_active && $account->isPlaceholder()),
        ];
    }
}
