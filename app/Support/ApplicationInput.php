<?php

namespace App\Support;

use App\Models\Application;
use Illuminate\Support\Str;

/**
 * Sanitasi & normalisasi payload formulir pendaftaran IM Japan sebelum validasi.
 */
final class ApplicationInput
{
    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public static function normalize(array $data): array
    {
        $normalized = $data;

        foreach ([
            'full_name', 'parent_name', 'parent_occupation', 'birth_place',
            'address', 'social_media', 'hobbies', 'japan_visit_history',
        ] as $field) {
            if (array_key_exists($field, $normalized) && is_string($normalized[$field])) {
                $clean = Str::squish($normalized[$field]);
                $normalized[$field] = $clean === '' ? null : $clean;
            }
        }

        if (isset($normalized['motivation'])) {
            $normalized['motivation'] = Sanitizer::multiline($normalized['motivation']);
        }

        if (isset($normalized['email']) && is_string($normalized['email'])) {
            $normalized['email'] = Sanitizer::email($normalized['email']);
        }

        foreach (['phone', 'parent_phone'] as $phoneField) {
            if (isset($normalized[$phoneField]) && is_string($normalized[$phoneField])) {
                $normalized[$phoneField] = PhoneNumber::normalize($normalized[$phoneField]);
            }
        }

        foreach (['province_code', 'city_code', 'district_code', 'village_code', 'blood_type'] as $nullableField) {
            if (array_key_exists($nullableField, $normalized) && is_string($normalized[$nullableField])) {
                $trimmed = trim($normalized[$nullableField]);
                $normalized[$nullableField] = $trimmed === '' ? null : $trimmed;
            }
        }

        // Angka desimal berat badan: izinkan koma (60,5 -> 60.5).
        if (isset($normalized['weight_kg']) && is_string($normalized['weight_kg'])) {
            $normalized['weight_kg'] = str_replace(',', '.', trim($normalized['weight_kg']));
        }

        foreach (['is_married', 'drinks_alcohol', 'smokes', 'terms_accepted', 'declaration_accepted'] as $boolField) {
            if (array_key_exists($boolField, $normalized)) {
                $normalized[$boolField] = self::toBool($normalized[$boolField]);
            }
        }

        foreach (Application::HEALTH_QUESTIONS as $question) {
            $flag = $question['flag'];
            $note = $question['note'];

            if (array_key_exists($flag, $normalized)) {
                $normalized[$flag] = self::toBool($normalized[$flag]);
            }

            if (isset($normalized[$note]) && is_string($normalized[$note])) {
                $clean = Str::squish($normalized[$note]);
                $normalized[$note] = $clean === '' ? null : $clean;
            }

            if (($normalized[$flag] ?? null) === false) {
                $normalized[$note] = null;
            }
        }

        // Tabel Riwayat Pendidikan
        if (isset($normalized['educations']) && is_array($normalized['educations'])) {
            $normalized['educations'] = array_values(array_map(static function (mixed $row): mixed {
                if (! is_array($row)) {
                    return $row;
                }

                return [
                    'start_period' => is_string($row['start_period'] ?? null) ? Str::squish($row['start_period']) : '',
                    'end_period' => is_string($row['end_period'] ?? null) ? Str::squish($row['end_period']) : '',
                    'school_name' => is_string($row['school_name'] ?? null) ? Str::squish($row['school_name']) : '',
                ];
            }, $normalized['educations']));
        }

        // Tabel Pengalaman Kerja (opsional: buang baris yang benar-benar kosong)
        if (isset($normalized['work_experiences']) && is_array($normalized['work_experiences'])) {
            $cleaned = [];

            foreach ($normalized['work_experiences'] as $row) {
                if (! is_array($row)) {
                    continue;
                }

                $entry = [
                    'start_period' => is_string($row['start_period'] ?? null) ? Str::squish($row['start_period']) : '',
                    'end_period' => is_string($row['end_period'] ?? null) ? Str::squish($row['end_period']) : '',
                    'detail' => is_string($row['detail'] ?? null) ? Str::squish($row['detail']) : '',
                ];

                if ($entry['start_period'] !== '' || $entry['end_period'] !== '' || $entry['detail'] !== '') {
                    $cleaned[] = $entry;
                }
            }

            $normalized['work_experiences'] = $cleaned;
        }

        // Tabel Kontak Darurat
        if (isset($normalized['emergency_contacts']) && is_array($normalized['emergency_contacts'])) {
            $normalized['emergency_contacts'] = array_values(array_map(static function (mixed $row): mixed {
                if (! is_array($row)) {
                    return $row;
                }

                return [
                    'name' => is_string($row['name'] ?? null) ? Str::squish($row['name']) : '',
                    'relation' => is_string($row['relation'] ?? null) ? Str::squish($row['relation']) : '',
                    'age' => is_numeric($row['age'] ?? null) ? (int) $row['age'] : ($row['age'] ?? null),
                    'phone' => is_string($row['phone'] ?? null) ? PhoneNumber::normalize($row['phone']) : '',
                ];
            }, $normalized['emergency_contacts']));
        }

        return $normalized;
    }

    private static function toBool(mixed $value): mixed
    {
        if (is_bool($value)) {
            return $value;
        }

        if ($value === null || $value === '') {
            return null;
        }

        $parsed = filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);

        return $parsed ?? $value;
    }
}
