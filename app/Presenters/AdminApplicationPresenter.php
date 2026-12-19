<?php

namespace App\Presenters;

use App\Enums\ApplicationStatus;
use App\Enums\DocumentType;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\ApplicationStatusLog;
use App\Support\PhoneNumber;
use App\Support\Region;
use Illuminate\Database\Eloquent\Model;

/**
 * Format data pendaftar IM Japan untuk tabel dan halaman detail dashboard admin.
 */
final class AdminApplicationPresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function row(Application $application): array
    {
        return [
            'ulid' => $application->ulid,
            'reference' => $application->referenceNumber(),
            'batch_name' => $application->batch?->name,
            'batch_label' => $application->batch?->fullLabel(),
            'status' => $application->status->value,
            'status_label' => $application->status->label(),
            'full_name' => $application->full_name,
            'email' => $application->email,
            'phone' => $application->phone,
            'phone_formatted' => PhoneNumber::format($application->phone),
            'gender' => $application->gender->value,
            'gender_label' => $application->gender->label(),
            'age' => $application->birth_date->age,
            'city_name' => self::regionName($application->getRelationValue('city')),
            'province_name' => self::regionName($application->getRelationValue('province')),
            'health_flags_count' => $application->healthFlagsCount(),
            'submitted_at' => $application->submitted_at->toIso8601String(),
        ];
    }

    /**
     * Detail lengkap 1 pendaftar untuk halaman `/dashboard/pendaftar/{ulid}`.
     *
     * @return array<string, mixed>
     */
    public static function detail(Application $application): array
    {
        $application->loadMissing([
            'batch',
            'documents' => fn ($q) => $q->orderBy('id'),
            'termsDocument',
            'statusLogs' => fn ($q) => $q->with('changedBy')->latest('created_at')->latest('id'),
            ...Application::REGION_RELATIONS,
        ]);

        $groupedDocs = $application->documents->groupBy(fn (ApplicationDocument $d) => $d->type->value);

        $documents = array_map(static function (DocumentType $type) use ($application, $groupedDocs): array {
            $items = $groupedDocs->get($type->value, collect());

            return [
                'type' => $type->value,
                'label' => $type->label(),
                'multiple' => $type->allowsMultiple(),
                'files' => array_values($items->map(fn (ApplicationDocument $doc) => [
                    'id' => $doc->id,
                    'original_name' => $doc->original_name,
                    'mime' => $doc->mime,
                    'size_bytes' => $doc->size_bytes,
                    'url' => route('dashboard.applications.documents.show', [
                        'application' => $application->ulid,
                        'document' => $doc->id,
                    ]),
                    'download_url' => route('dashboard.applications.documents.show', [
                        'application' => $application->ulid,
                        'document' => $doc->id,
                        'download' => 1,
                    ]),
                ])->all()),
            ];
        }, DocumentType::cases());

        $healthQuestions = array_map(static function (array $item) use ($application): array {
            return [
                'key' => $item['flag'],
                'short' => $item['short'],
                'question' => $item['question'],
                'answer' => (bool) $application->getAttribute($item['flag']),
                'note' => $application->getAttribute($item['note']),
            ];
        }, Application::HEALTH_QUESTIONS);

        $regionParts = array_filter([
            self::regionName($application->getRelationValue('village')),
            self::regionName($application->getRelationValue('district')),
            self::regionName($application->getRelationValue('city')),
            self::regionName($application->getRelationValue('province')),
        ]);

        return [
            'application' => [
                'ulid' => $application->ulid,
                'reference' => $application->referenceNumber(),
                'batch_name' => $application->batch?->name,
                'batch_label' => $application->batch?->fullLabel(),
                'status' => $application->status->value,
                'status_label' => $application->status->label(),
                'submitted_at' => $application->submitted_at->toIso8601String(),
                'status_changed_at' => $application->status_changed_at?->toIso8601String(),

                'full_name' => $application->full_name,
                'phone' => $application->phone,
                'phone_formatted' => PhoneNumber::format($application->phone),
                'email' => $application->email,
                'parent_name' => $application->parent_name,
                'parent_phone' => $application->parent_phone,
                'parent_phone_formatted' => PhoneNumber::format($application->parent_phone),
                'parent_occupation' => $application->parent_occupation,
                'birth_place' => $application->birth_place,
                'birth_date' => $application->birth_date->format('Y-m-d'),
                'age' => $application->birth_date->age,
                'address' => $application->address,
                'region_full' => implode(', ', $regionParts),
                'city_name' => self::regionName($application->getRelationValue('city')),
                'province_name' => self::regionName($application->getRelationValue('province')),
                'is_married' => $application->is_married,
                'gender' => $application->gender->value,
                'gender_label' => $application->gender->label(),
                'religion' => $application->religion->value,
                'religion_label' => $application->religion->label(),
                'blood_type' => $application->blood_type?->label(),
                'social_media' => $application->social_media,

                'vision_status' => $application->vision_status->value,
                'vision_status_label' => $application->vision_status->label(),
                'dominant_hand' => $application->dominant_hand->value,
                'dominant_hand_label' => $application->dominant_hand->label(),
                'height_cm' => $application->height_cm,
                'weight_kg' => (float) $application->weight_kg,
                'waist_cm' => $application->waist_cm,
                'drinks_alcohol' => $application->drinks_alcohol,
                'smokes' => $application->smokes,
                'health_flags_count' => $application->healthFlagsCount(),
                'health_questions' => $healthQuestions,

                'educations' => $application->educations,
                'hobbies' => $application->hobbies,
                'japan_visit_history' => $application->japan_visit_history,
                'motivation' => $application->motivation,
                'work_experiences' => $application->work_experiences ?? [],
                'emergency_contacts' => $application->emergency_contacts,

                'terms_title' => $application->termsDocument?->title,
                'terms_version' => $application->termsDocument?->version_label,
                'terms_accepted_at' => $application->terms_accepted_at->toIso8601String(),
                'declaration_accepted_at' => $application->declaration_accepted_at->toIso8601String(),
            ],
            'documents' => $documents,
            'transitions' => array_map(
                fn (ApplicationStatus $status) => [
                    'value' => $status->value,
                    'label' => $status->label(),
                ],
                $application->status->allowedTransitions(),
            ),
            'logs' => $application->statusLogs->map(fn (ApplicationStatusLog $log) => [
                'id' => $log->id,
                'from_status' => $log->from_status?->value,
                'from_label' => $log->from_status?->label(),
                'to_status' => $log->to_status->value,
                'to_label' => $log->to_status->label(),
                'changed_by' => $log->changedBy?->name,
                'note' => $log->note,
                'created_at' => $log->created_at?->toIso8601String(),
            ])->all(),
        ];
    }

    private static function regionName(mixed $model): ?string
    {
        return $model instanceof Model ? Region::format((string) $model->getAttribute('name')) : null;
    }
}
