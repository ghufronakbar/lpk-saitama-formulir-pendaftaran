<?php

namespace App\Http\Requests\Admin;

use App\Enums\TemplateKind;
use App\Services\TermsStorage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreTermsDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $version = $this->input('version_label');
        $kind = $this->input('kind', TemplateKind::Terms->value);

        $this->merge([
            'kind' => is_string($kind) ? trim($kind) : TemplateKind::Terms->value,
            'title' => Str::squish((string) $this->input('title')),
            'version_label' => is_string($version) && Str::squish($version) !== '' ? Str::squish($version) : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'kind' => ['required', Rule::enum(TemplateKind::class)],
            'title' => ['required', 'string', 'min:3', 'max:160'],
            'version_label' => ['nullable', 'string', 'max:40'],
            'file' => ['required', 'file', 'max:'.TermsStorage::MAX_KILOBYTES, 'mimes:pdf'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'kind.required' => 'Pilih jenis dokumen template.',
            'title.required' => 'Judul dokumen wajib diisi.',
            'file.required' => 'Pilih file PDF terlebih dahulu.',
            'file.mimes' => 'File dokumen harus berformat PDF.',
            'file.max' => 'Ukuran file PDF maksimal 10 MB.',
        ];
    }

    public function templateKind(): TemplateKind
    {
        return TemplateKind::from((string) $this->validated('kind'));
    }
}
