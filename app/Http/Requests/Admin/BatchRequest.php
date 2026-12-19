<?php

namespace App\Http\Requests\Admin;

use App\Models\Batch;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $period = $this->input('period_label');
        $desc = $this->input('description');

        $this->merge([
            'name' => Str::squish((string) $this->input('name')),
            'period_label' => is_string($period) && Str::squish($period) !== '' ? Str::squish($period) : null,
            'description' => is_string($desc) && Str::squish($desc) !== '' ? Str::squish($desc) : null,
            'is_open' => $this->boolean('is_open', true),
            'sort_order' => is_numeric($this->input('sort_order')) ? (int) $this->input('sort_order') : 0,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Batch|null $batch */
        $batch = $this->route('batch');

        return [
            'name' => [
                'required',
                'string',
                'min:2',
                'max:100',
                Rule::unique('batches', 'name')->ignore($batch?->id),
            ],
            'period_label' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:300'],
            'is_open' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama angkatan wajib diisi (mis. Angkatan 45).',
            'name.unique' => 'Nama angkatan ini sudah ada. Gunakan nama yang berbeda.',
        ];
    }
}
