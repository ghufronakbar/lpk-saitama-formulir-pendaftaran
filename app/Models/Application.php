<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use App\Enums\BloodType;
use App\Enums\DominantHand;
use App\Enums\Gender;
use App\Enums\Religion;
use App\Enums\VisionStatus;
use Carbon\CarbonImmutable;
use Database\Factories\ApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\Village;

/**
 * Satu pendaftaran peserta Program Reguler / IM Japan (tanpa akun peserta).
 *
 * @property int $id
 * @property string $ulid
 * @property int|null $batch_id
 * @property ApplicationStatus $status
 * @property CarbonImmutable $submitted_at
 * @property CarbonImmutable|null $status_changed_at
 * @property string $full_name
 * @property string $phone
 * @property string $email
 * @property string $parent_name
 * @property string $parent_phone
 * @property string $parent_occupation
 * @property string $birth_place
 * @property CarbonImmutable $birth_date
 * @property string|null $province_code
 * @property string|null $city_code
 * @property string|null $district_code
 * @property string|null $village_code
 * @property string $address
 * @property bool $is_married
 * @property Gender $gender
 * @property Religion $religion
 * @property BloodType|null $blood_type
 * @property string|null $social_media
 * @property VisionStatus $vision_status
 * @property DominantHand $dominant_hand
 * @property int $height_cm
 * @property string $weight_kg
 * @property int $waist_cm
 * @property bool $drinks_alcohol
 * @property bool $smokes
 * @property bool $has_surgery
 * @property string|null $surgery_note
 * @property bool $has_fracture
 * @property string|null $fracture_note
 * @property bool $has_sprain_dislocation
 * @property string|null $sprain_dislocation_note
 * @property bool $has_lump_keloid
 * @property string|null $lump_keloid_note
 * @property bool $has_scar
 * @property string|null $scar_note
 * @property bool $has_contagious_disease
 * @property string|null $contagious_disease_note
 * @property bool $has_serious_illness
 * @property string|null $serious_illness_note
 * @property bool $has_birthmark
 * @property string|null $birthmark_note
 * @property bool $has_internal_organ_disorder
 * @property string|null $internal_organ_disorder_note
 * @property bool $has_limb_disorder
 * @property string|null $limb_disorder_note
 * @property bool $has_physical_disability
 * @property string|null $physical_disability_note
 * @property bool $has_cavities
 * @property string|null $cavities_note
 * @property bool $has_eye_problem
 * @property string|null $eye_problem_note
 * @property bool $has_dentures
 * @property string|null $dentures_note
 * @property bool $has_tattoo
 * @property string|null $tattoo_note
 * @property bool $has_piercing
 * @property string|null $piercing_note
 * @property bool $takes_routine_medication
 * @property string|null $routine_medication_note
 * @property array<int, array{start_period: string, end_period: string, school_name: string}> $educations
 * @property string $hobbies
 * @property string|null $japan_visit_history
 * @property string $motivation
 * @property array<int, array{start_period: string, end_period: string, detail: string}>|null $work_experiences
 * @property array<int, array{name: string, relation: string, age: int, phone: string}> $emergency_contacts
 * @property int|null $terms_document_id
 * @property CarbonImmutable $terms_accepted_at
 * @property CarbonImmutable $declaration_accepted_at
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read Batch|null $batch
 * @property-read TermsDocument|null $termsDocument
 * @property-read Province|null $province
 * @property-read City|null $city
 * @property-read District|null $district
 * @property-read Village|null $village
 */
#[Fillable([
    'batch_id',
    'full_name', 'phone', 'email',
    'parent_name', 'parent_phone', 'parent_occupation',
    'birth_place', 'birth_date',
    'province_code', 'city_code', 'district_code', 'village_code', 'address',
    'is_married', 'gender', 'religion', 'blood_type', 'social_media',
    'vision_status', 'dominant_hand', 'height_cm', 'weight_kg', 'waist_cm',
    'drinks_alcohol', 'smokes',
    'has_surgery', 'surgery_note',
    'has_fracture', 'fracture_note',
    'has_sprain_dislocation', 'sprain_dislocation_note',
    'has_lump_keloid', 'lump_keloid_note',
    'has_scar', 'scar_note',
    'has_contagious_disease', 'contagious_disease_note',
    'has_serious_illness', 'serious_illness_note',
    'has_birthmark', 'birthmark_note',
    'has_internal_organ_disorder', 'internal_organ_disorder_note',
    'has_limb_disorder', 'limb_disorder_note',
    'has_physical_disability', 'physical_disability_note',
    'has_cavities', 'cavities_note',
    'has_eye_problem', 'eye_problem_note',
    'has_dentures', 'dentures_note',
    'has_tattoo', 'tattoo_note',
    'has_piercing', 'piercing_note',
    'takes_routine_medication', 'routine_medication_note',
    'educations', 'hobbies', 'japan_visit_history', 'motivation',
    'work_experiences', 'emergency_contacts',
])]
class Application extends Model
{
    /** @use HasFactory<ApplicationFactory> */
    use HasFactory, HasUlids;

    /** Relasi wilayah untuk eager loading di daftar, detail, & export. */
    public const REGION_RELATIONS = ['province', 'city', 'district', 'village'];

    /**
     * 17 pertanyaan riwayat kesehatan & kondisi fisik sesuai Formulir Pendaftaran LPK Saitama.
     * Dipakai seragam oleh validasi, presenter detail admin, dan export Excel.
     *
     * @var list<array{flag: string, note: string, short: string, question: string}>
     */
    public const HEALTH_QUESTIONS = [
        [
            'flag' => 'has_surgery',
            'note' => 'surgery_note',
            'short' => 'Tindakan Operasi',
            'question' => 'Apakah pernah melakukan tindakan operasi? (Jika pernah, jelaskan operasi apa dan tahun berapa)',
        ],
        [
            'flag' => 'has_fracture',
            'note' => 'fracture_note',
            'short' => 'Riwayat Patah Tulang',
            'question' => 'Apakah ada riwayat patah tulang? (Jika pernah, jelaskan di bagian mana dan kapan terjadi)',
        ],
        [
            'flag' => 'has_sprain_dislocation',
            'note' => 'sprain_dislocation_note',
            'short' => 'Terkilir / Disposisi Tulang',
            'question' => 'Apakah ada riwayat terkilir / keseleo yang mengakibatkan disposisi/perubahan bentuk tulang?',
        ],
        [
            'flag' => 'has_lump_keloid',
            'note' => 'lump_keloid_note',
            'short' => 'Benjolan / Keloid',
            'question' => 'Apakah punya benjolan (keloid / daging tumbuh / sejenisnya)? (Jelaskan bagian tubuh & ukuran)',
        ],
        [
            'flag' => 'has_scar',
            'note' => 'scar_note',
            'short' => 'Bekas Luka',
            'question' => 'Apakah mempunyai bekas luka? (Jelaskan bekas luka apa dan di bagian tubuh mana)',
        ],
        [
            'flag' => 'has_contagious_disease',
            'note' => 'contagious_disease_note',
            'short' => 'Penyakit Menular',
            'question' => 'Apakah memiliki riwayat mengidap penyakit menular (Contoh: Panu, Covid-19, cacingan)?',
        ],
        [
            'flag' => 'has_serious_illness',
            'note' => 'serious_illness_note',
            'short' => 'Sakit Parah',
            'question' => 'Apakah memiliki riwayat sakit parah (Contoh: asma, flek paru-paru, lemah jantung, gagal ginjal, liver, ambeien)?',
        ],
        [
            'flag' => 'has_birthmark',
            'note' => 'birthmark_note',
            'short' => 'Tanda Lahir',
            'question' => 'Apakah memiliki tanda lahir (Contoh: tompel, bagian kulit hitam, bagian kulit putih)?',
        ],
        [
            'flag' => 'has_internal_organ_disorder',
            'note' => 'internal_organ_disorder_note',
            'short' => 'Kelainan Organ Dalam',
            'question' => 'Apakah memiliki kelainan organ dalam (Contoh: hernia, maag akut, GERD, usus buntu)?',
        ],
        [
            'flag' => 'has_limb_disorder',
            'note' => 'limb_disorder_note',
            'short' => 'Kelainan Anggota Gerak',
            'question' => 'Apakah memiliki kelainan anggota gerak (Skoliosis, lordosis, kifosis, tangan tremor, kaki X/O, tangan X/O, tangan bengkok)?',
        ],
        [
            'flag' => 'has_physical_disability',
            'note' => 'physical_disability_note',
            'short' => 'Kelainan / Cacat Fisik',
            'question' => 'Apakah memiliki kelainan / cacat fisik (mata sipit sebelah, telinga terlipat, bibir sumbing, mata juling, jari ≠ 5, kelainan saraf)?',
        ],
        [
            'flag' => 'has_cavities',
            'note' => 'cavities_note',
            'short' => 'Gigi Berlubang',
            'question' => 'Apakah memiliki gigi berlubang? (Di bagian gigi sebelah mana dan ada berapa)',
        ],
        [
            'flag' => 'has_eye_problem',
            'note' => 'eye_problem_note',
            'short' => 'Masalah Mata',
            'question' => 'Apakah ada masalah mata (buta warna, minus, plus, silinder, juling, rabun senja)? (Khusus minus & silinder, beri info ukurannya)',
        ],
        [
            'flag' => 'has_dentures',
            'note' => 'dentures_note',
            'short' => 'Gigi Palsu',
            'question' => 'Apakah mempunyai gigi palsu? (Berapa jumlahnya dan sementara atau tanam permanen)',
        ],
        [
            'flag' => 'has_tattoo',
            'note' => 'tattoo_note',
            'short' => 'Tattoo',
            'question' => 'Apakah ada tattoo di tubuh? (Jika ada, di bagian tubuh mana)',
        ],
        [
            'flag' => 'has_piercing',
            'note' => 'piercing_note',
            'short' => 'Bekas Tindik',
            'question' => 'Apakah ada bekas tindik di telinga / bagian tubuh lainnya? (Berapa jumlah bekas tindiknya)',
        ],
        [
            'flag' => 'takes_routine_medication',
            'note' => 'routine_medication_note',
            'short' => 'Obat Rutin',
            'question' => 'Apakah sedang mengonsumsi obat-obatan secara rutin? (Sebutkan jenis obat yang dikonsumsi)',
        ],
    ];

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'submitted',
    ];

    /**
     * @return list<string>
     */
    public function uniqueIds(): array
    {
        return ['ulid'];
    }

    public function getRouteKeyName(): string
    {
        return 'ulid';
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ApplicationStatus::class,
            'submitted_at' => 'datetime',
            'status_changed_at' => 'datetime',
            'birth_date' => 'date',
            'is_married' => 'boolean',
            'gender' => Gender::class,
            'religion' => Religion::class,
            'blood_type' => BloodType::class,
            'vision_status' => VisionStatus::class,
            'dominant_hand' => DominantHand::class,
            'height_cm' => 'integer',
            'weight_kg' => 'decimal:1',
            'waist_cm' => 'integer',
            'drinks_alcohol' => 'boolean',
            'smokes' => 'boolean',
            'has_surgery' => 'boolean',
            'has_fracture' => 'boolean',
            'has_sprain_dislocation' => 'boolean',
            'has_lump_keloid' => 'boolean',
            'has_scar' => 'boolean',
            'has_contagious_disease' => 'boolean',
            'has_serious_illness' => 'boolean',
            'has_birthmark' => 'boolean',
            'has_internal_organ_disorder' => 'boolean',
            'has_limb_disorder' => 'boolean',
            'has_physical_disability' => 'boolean',
            'has_cavities' => 'boolean',
            'has_eye_problem' => 'boolean',
            'has_dentures' => 'boolean',
            'has_tattoo' => 'boolean',
            'has_piercing' => 'boolean',
            'takes_routine_medication' => 'boolean',
            'educations' => 'array',
            'work_experiences' => 'array',
            'emergency_contacts' => 'array',
            'terms_accepted_at' => 'datetime',
            'declaration_accepted_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<ApplicationDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(ApplicationDocument::class);
    }

    /**
     * @return HasMany<ApplicationStatusLog, $this>
     */
    public function statusLogs(): HasMany
    {
        return $this->hasMany(ApplicationStatusLog::class);
    }

    /**
     * @return BelongsTo<Batch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batch::class);
    }

    /**
     * @return BelongsTo<TermsDocument, $this>
     */
    public function termsDocument(): BelongsTo
    {
        return $this->belongsTo(TermsDocument::class);
    }

    /**
     * @return BelongsTo<Province, $this>
     */
    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class, 'province_code', 'code');
    }

    /**
     * @return BelongsTo<City, $this>
     */
    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_code', 'code');
    }

    /**
     * @return BelongsTo<District, $this>
     */
    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class, 'district_code', 'code');
    }

    /**
     * @return BelongsTo<Village, $this>
     */
    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class, 'village_code', 'code');
    }

    /**
     * Nomor pendaftaran unik untuk pendaftar & admin, mis. "IMJ-7QX2M4KD".
     */
    public function referenceNumber(): string
    {
        return 'IMJ-'.strtoupper(substr($this->ulid, -8));
    }

    /**
     * Jumlah pertanyaan riwayat kesehatan yang dijawab "Ya".
     */
    public function healthFlagsCount(): int
    {
        $count = 0;

        foreach (self::HEALTH_QUESTIONS as $item) {
            if ($this->getAttribute($item['flag']) === true) {
                $count++;
            }
        }

        return $count;
    }
}
