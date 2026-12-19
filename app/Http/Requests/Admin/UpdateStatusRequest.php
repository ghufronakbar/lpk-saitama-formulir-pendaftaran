<?php

namespace App\Http\Requests\Admin;

use App\Enums\ApplicationStatus;
use App\Models\Application;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('changeStatus', $this->application()) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $note = $this->input('note');

        $this->merge(['note' => is_string($note) && Str::squish($note) !== '' ? Str::squish($note) : null]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(ApplicationStatus::class)],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $to = ApplicationStatus::tryFrom((string) $this->input('status'));

                if ($to !== null && ! $this->application()->status->canTransitionTo($to)) {
                    $validator->errors()->add('status', $this->transitionMessage($this->application()->status, $to));
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Pilih status tujuan.',
            'status.enum' => 'Status tidak dikenal.',
            'note.max' => 'Catatan maksimal 500 karakter.',
        ];
    }

    public function targetStatus(): ApplicationStatus
    {
        return ApplicationStatus::from((string) $this->validated('status'));
    }

    public function note(): ?string
    {
        $note = $this->validated('note');

        return is_string($note) ? $note : null;
    }

    public function transitionMessage(ApplicationStatus $from, ApplicationStatus $to): string
    {
        return "Status tidak bisa diubah dari {$from->label()} ke {$to->label()}.";
    }

    private function application(): Application
    {
        /** @var Application */
        return $this->route('application');
    }
}
