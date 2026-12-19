<?php

namespace App\Http\Requests\Admin;

use App\Support\PhoneNumber;
use App\Support\Sanitizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class UpdatePaymentSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'whatsapp_number' => PhoneNumber::normalize((string) $this->input('whatsapp_number')),
            'whatsapp_name' => Str::squish((string) $this->input('whatsapp_name')),
            'payment_instructions' => Sanitizer::multiline($this->input('payment_instructions')),
            'whatsapp_message_template' => Sanitizer::multiline($this->input('whatsapp_message_template')),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'registration_fee' => ['required', 'integer', 'min:0', 'max:100000000'],
            'payment_instructions' => ['nullable', 'string', 'max:2000'],
            'whatsapp_number' => ['required', 'string', 'regex:'.PhoneNumber::PATTERN],
            'whatsapp_name' => ['required', 'string', 'min:2', 'max:120'],
            'whatsapp_message_template' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'registration_fee.required' => 'Nominal biaya pendaftaran wajib diisi.',
            'registration_fee.integer' => 'Nominal biaya pendaftaran harus berupa angka bulat.',
            'whatsapp_number.required' => 'Nomor WhatsApp kontak pembayaran wajib diisi.',
            'whatsapp_number.regex' => 'Masukkan nomor WhatsApp Indonesia yang valid (diawali 08, 10–13 digit).',
            'whatsapp_name.required' => 'Nama kontak WhatsApp wajib diisi.',
        ];
    }
}
