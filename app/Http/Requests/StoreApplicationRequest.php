<?php

namespace App\Http\Requests;

use App\Support\ApplicationInput;
use App\Support\ApplicationRules;
use Illuminate\Foundation\Http\FormRequest;

class StoreApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $input = ApplicationInput::normalize($this->all());

        // Jika pendaftar mengirim 1 file ijazah tunggal (bukan array), bungkus menjadi array 1 elemen.
        if (isset($input['ijazah']) && ! is_array($input['ijazah'])) {
            $input['ijazah'] = [$input['ijazah']];
        }

        $this->replace($input);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return ApplicationRules::rules($this->all());
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ApplicationRules::messages();
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ApplicationRules::attributes();
    }
}
