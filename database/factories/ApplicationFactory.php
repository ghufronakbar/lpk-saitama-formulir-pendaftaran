<?php

namespace Database\Factories;

use App\Enums\ApplicationStatus;
use App\Enums\BloodType;
use App\Enums\DominantHand;
use App\Enums\Gender;
use App\Enums\Religion;
use App\Enums\VisionStatus;
use App\Models\Application;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Application>
 */
class ApplicationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $gender = fake()->randomElement(Gender::cases());
        $submittedAt = fake()->dateTimeBetween('-25 days', 'now');

        return [
            'status' => ApplicationStatus::Submitted,
            'submitted_at' => $submittedAt,
            'status_changed_at' => $submittedAt,

            'full_name' => fake()->name($gender === Gender::Male ? 'male' : 'female'),
            'phone' => '08'.fake()->numerify('##########'),
            'email' => fake()->unique()->safeEmail(),
            'parent_name' => fake()->name(),
            'parent_phone' => '08'.fake()->numerify('##########'),
            'parent_occupation' => fake()->randomElement(['Wiraswasta', 'Petani', 'Karyawan Swasta', 'Pedagang', 'PNS', 'Buruh']),
            'birth_place' => fake()->randomElement(['Magelang', 'Temanggung', 'Yogyakarta', 'Semarang', 'Purworejo', 'Wonosobo']),
            'birth_date' => fake()->dateTimeBetween('-24 years', '-19 years')->format('Y-m-d'),

            'province_code' => null,
            'city_code' => null,
            'district_code' => null,
            'village_code' => null,
            'address' => 'Jl. '.fake()->streetName().' No. '.fake()->numberBetween(1, 99).', RT 0'.fake()->numberBetween(1, 9).'/RW 0'.fake()->numberBetween(1, 5),

            'is_married' => false,
            'gender' => $gender,
            'religion' => fake()->randomElement(Religion::cases()),
            'blood_type' => fake()->optional(0.75)->randomElement(BloodType::cases()),
            'social_media' => fake()->optional(0.7)->passthrough('@'.fake()->userName()),

            'vision_status' => VisionStatus::Normal,
            'dominant_hand' => DominantHand::Right,
            'height_cm' => $gender === Gender::Male ? fake()->numberBetween(162, 180) : fake()->numberBetween(154, 168),
            'weight_kg' => $gender === Gender::Male ? fake()->numberBetween(52, 75) : fake()->numberBetween(43, 60),
            'waist_cm' => fake()->numberBetween(68, 86),
            'drinks_alcohol' => false,
            'smokes' => fake()->boolean(20),

            'has_surgery' => false,
            'surgery_note' => null,
            'has_fracture' => false,
            'fracture_note' => null,
            'has_sprain_dislocation' => false,
            'sprain_dislocation_note' => null,
            'has_lump_keloid' => false,
            'lump_keloid_note' => null,
            'has_scar' => false,
            'scar_note' => null,
            'has_contagious_disease' => false,
            'contagious_disease_note' => null,
            'has_serious_illness' => false,
            'serious_illness_note' => null,
            'has_birthmark' => false,
            'birthmark_note' => null,
            'has_internal_organ_disorder' => false,
            'internal_organ_disorder_note' => null,
            'has_limb_disorder' => false,
            'limb_disorder_note' => null,
            'has_physical_disability' => false,
            'physical_disability_note' => null,
            'has_cavities' => false,
            'cavities_note' => null,
            'has_eye_problem' => false,
            'eye_problem_note' => null,
            'has_dentures' => false,
            'dentures_note' => null,
            'has_tattoo' => false,
            'tattoo_note' => null,
            'has_piercing' => false,
            'piercing_note' => null,
            'takes_routine_medication' => false,
            'routine_medication_note' => null,

            'educations' => [
                [
                    'start_period' => '07/2016',
                    'end_period' => '06/2019',
                    'school_name' => 'SMP Negeri '.fake()->numberBetween(1, 5).' Magelang',
                ],
                [
                    'start_period' => '07/2019',
                    'end_period' => '05/2022',
                    'school_name' => 'SMK Negeri '.fake()->numberBetween(1, 3).' Magelang - '.fake()->randomElement(['Teknik Mesin', 'Teknik Otomotif', 'Teknik Elektro', 'IPA', 'IPS']),
                ],
            ],
            'hobbies' => fake()->randomElement(['Olahraga & Lari', 'Sepak Bola', 'Membaca & Belajar Bahasa', 'Bulu Tangkis', 'Berenang']),
            'japan_visit_history' => null,
            'motivation' => 'Ingin meningkatkan keterampilan kerja di Jepang, membantu perekonomian keluarga, serta mengumpulkan modal usaha mandiri setelah pulang ke Indonesia.',
            'work_experiences' => fake()->boolean(60) ? [
                [
                    'start_period' => '08/2022',
                    'end_period' => '10/2025',
                    'detail' => 'PT '.fake()->company().' - Operator Produksi',
                ],
            ] : [],
            'emergency_contacts' => [
                [
                    'name' => fake()->name(),
                    'relation' => fake()->randomElement(['Kakak Kandung', 'Paman', 'Bibi', 'Adik Kandung']),
                    'age' => fake()->numberBetween(24, 52),
                    'phone' => '08'.fake()->numerify('##########'),
                ],
            ],

            'terms_document_id' => null,
            'terms_accepted_at' => $submittedAt,
            'declaration_accepted_at' => $submittedAt,
        ];
    }

    public function status(ApplicationStatus $status): static
    {
        return $this->state(fn () => ['status' => $status]);
    }
}
