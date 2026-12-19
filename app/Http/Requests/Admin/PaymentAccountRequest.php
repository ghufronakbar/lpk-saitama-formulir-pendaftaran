<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class PaymentAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $notes = $this->input('notes');

        $this->merge([
            'bank_name' => Str::squish((string) $this->input('bank_name')),
            'account_number' => Str::squish((string) $this->input('account_number')),
            'account_holder' => Str::squish((string) $this->input('account_holder')),
            'notes' => is_string($notes) && Str::squish($notes) !== '' ? Str::squish($notes) : null,
            'is_active' => $this->boolean('is_active', true),
            'sort_order' => is_numeric($this->input('sort_order')) ? (int) $this->input('sort_order') : 0,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'bank_name' => ['required', 'string', 'min:2', 'max:80'],
            'account_number' => ['required', 'string', 'min:4', 'max:60'],
            'account_holder' => ['required', 'string', 'min:2', 'max:120'],
            'notes' => ['nullable', 'string', 'max:200'],
            'is_active' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'bank_name.required' => 'Nama bank wajib diisi.',
            'account_number.required' => 'Nomor rekening wajib diisi.',
            'account_holder.required' => 'Nama pemilik rekening wajib diisi.',
        ];
    }
}
