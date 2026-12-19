<?php

namespace App\Support;

use App\Enums\BloodType;
use App\Enums\DominantHand;
use App\Enums\Gender;
use App\Enums\Religion;
use App\Enums\VisionStatus;
use App\Models\Application;
use App\Services\DocumentStorage;
use Illuminate\Validation\Rule;

/**
 * Aturan validasi & pesan ramah bahasa Indonesia untuk formulir IM Japan.
 */
final class ApplicationRules
{
    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public static function rules(array $data): array
    {
        $provinceCode = is_string($data['province_code'] ?? null) ? $data['province_code'] : null;
        $cityCode = is_string($data['city_code'] ?? null) ? $data['city_code'] : null;
        $districtCode = is_string($data['district_code'] ?? null) ? $data['district_code'] : null;

        // Honeypot & Angkatan tujuan (wajib aktif/terbuka)
        $rules = [
            // Honeypot anti-bot: harus selalu kosong.
            'website' => ['nullable', 'max:0'],

            'batch_id' => [
                'required',
                'integer',
                Rule::exists('batches', 'id')->where('is_open', true),
            ],

            // Halaman 1: Identitas Pribadi & Orang Tua
            'full_name' => ['required', 'string', 'min:3', 'max:120', 'regex:'.Sanitizer::NAME_PATTERN],
            'phone' => ['required', 'string', 'regex:'.PhoneNumber::PATTERN],
            'email' => ['required', 'string', 'email', 'max:160'],
            'parent_name' => ['required', 'string', 'min:3', 'max:120', 'regex:'.Sanitizer::NAME_PATTERN],
            'parent_phone' => ['required', 'string', 'regex:'.PhoneNumber::PATTERN],
            'parent_occupation' => ['required', 'string', 'max:120'],
            'birth_place' => ['required', 'string', 'max:100'],
            'birth_date' => ['required', 'date', 'before:today', 'after:1960-01-01'],

            'province_code' => ['required', 'string', Rule::exists('indonesia_provinces', 'code')],
            'city_code' => [
                'required',
                'string',
                Rule::exists('indonesia_cities', 'code')->where('province_code', $provinceCode ?? ''),
            ],
            'district_code' => [
                'nullable',
                'string',
                Rule::exists('indonesia_districts', 'code')->where('city_code', $cityCode ?? ''),
            ],
            'village_code' => [
                'nullable',
                'string',
                Rule::exists('indonesia_villages', 'code')->where('district_code', $districtCode ?? ''),
            ],
            'address' => ['required', 'string', 'min:5', 'max:300'],

            'is_married' => ['required', 'boolean'],
            'gender' => ['required', Rule::enum(Gender::class)],
            'religion' => ['required', Rule::enum(Religion::class)],
            'blood_type' => ['nullable', Rule::enum(BloodType::class)],
            'social_media' => ['nullable', 'string', 'max:160'],

            // Halaman 1-2: Fisik & Kebiasaan
            'vision_status' => ['required', Rule::enum(VisionStatus::class)],
            'dominant_hand' => ['required', Rule::enum(DominantHand::class)],
            'height_cm' => ['required', 'integer', 'min:120', 'max:220'],
            'weight_kg' => ['required', 'numeric', 'min:30', 'max:200'],
            'waist_cm' => ['required', 'integer', 'min:45', 'max:180'],
            'drinks_alcohol' => ['required', 'boolean'],
            'smokes' => ['required', 'boolean'],

            // Halaman 2: Pendidikan, Minat & Bakat, Pengalaman Kerja, Kontak Darurat
            'educations' => ['required', 'array', 'min:1', 'max:10'],
            'educations.*.start_period' => ['required', 'string', 'max:30'],
            'educations.*.end_period' => ['required', 'string', 'max:30'],
            'educations.*.school_name' => ['required', 'string', 'max:180'],

            'hobbies' => ['required', 'string', 'max:255'],
            'japan_visit_history' => ['nullable', 'string', 'max:255'],
            'motivation' => ['required', 'string', 'min:10', 'max:2000'],

            'work_experiences' => ['nullable', 'array', 'max:10'],
            'work_experiences.*.start_period' => ['required', 'string', 'max:30'],
            'work_experiences.*.end_period' => ['required', 'string', 'max:30'],
            'work_experiences.*.detail' => ['required', 'string', 'max:220'],

            'emergency_contacts' => ['required', 'array', 'min:1', 'max:5'],
            'emergency_contacts.*.name' => ['required', 'string', 'min:2', 'max:120'],
            'emergency_contacts.*.relation' => ['required', 'string', 'max:60'],
            'emergency_contacts.*.age' => ['required', 'integer', 'min:12', 'max:100'],
            'emergency_contacts.*.phone' => ['required', 'string', 'regex:'.PhoneNumber::PATTERN],

            // 7 Berkas Wajib (Ijazah SD–terakhir mendukung 1–5 file)
            'photo' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png'],
            'ktp' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],
            'kk' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],
            'akta' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],
            'ijazah' => ['required', 'array', 'min:1', 'max:5'],
            'ijazah.*' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],
            'parent_ktp' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],
            'payment_proof' => ['required', 'file', 'max:'.DocumentStorage::MAX_KILOBYTES, 'mimes:jpg,jpeg,png,pdf'],

            // Persetujuan
            'terms_accepted' => ['accepted'],
            'declaration_accepted' => ['accepted'],
        ];

        foreach (Application::HEALTH_QUESTIONS as $question) {
            $flag = $question['flag'];
            $note = $question['note'];
            $rules[$flag] = ['required', 'boolean'];
            $rules[$note] = ['nullable', "required_if:{$flag},true,1", 'string', 'max:500'];
        }

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public static function messages(): array
    {
        $messages = [
            'full_name.regex' => 'Nama lengkap hanya boleh berisi huruf, spasi, dan tanda baca nama.',
            'parent_name.regex' => 'Nama orang tua/wali hanya boleh berisi huruf, spasi, dan tanda baca nama.',
            'phone.regex' => 'Masukkan nomor HP/WhatsApp Indonesia yang valid (diawali 08, 10–13 digit).',
            'parent_phone.regex' => 'Masukkan nomor telepon orang tua/wali yang valid (diawali 08, 10–13 digit).',
            'emergency_contacts.*.phone.regex' => 'Masukkan nomor HP/WA kontak darurat yang valid (diawali 08, 10–13 digit).',
            'educations.min' => 'Tambahkan minimal 1 riwayat pendidikan.',
            'emergency_contacts.min' => 'Tambahkan minimal 1 kontak darurat selain orang tua/wali.',
            'batch_id.required' => 'Pilih angkatan pendaftaran yang sedang dibuka.',
            'batch_id.exists' => 'Angkatan pendaftaran yang dipilih sedang ditutup atau tidak ditemukan.',
            'photo.required' => 'Pas foto soft file (background merah) wajib diunggah.',
            'photo.mimes' => 'Pas foto harus berformat JPG atau PNG.',
            'photo.max' => 'Ukuran pas foto maksimal 5 MB.',
            'ktp.required' => 'Foto / scan KTP siswa wajib diunggah.',
            'ktp.mimes' => 'File KTP harus berformat JPG, PNG, atau PDF.',
            'ktp.max' => 'Ukuran file KTP maksimal 5 MB.',
            'kk.required' => 'Foto / scan Kartu Keluarga (KK) wajib diunggah.',
            'kk.mimes' => 'File KK harus berformat JPG, PNG, atau PDF.',
            'kk.max' => 'Ukuran file KK maksimal 5 MB.',
            'akta.required' => 'Foto / scan Akta Kelahiran wajib diunggah.',
            'akta.mimes' => 'File Akta Kelahiran harus berformat JPG, PNG, atau PDF.',
            'akta.max' => 'Ukuran file Akta Kelahiran maksimal 5 MB.',
            'ijazah.required' => 'Ijazah SD sampai pendidikan terakhir wajib diunggah (minimal 1 file).',
            'ijazah.min' => 'Unggah minimal 1 file ijazah (SD s.d. pendidikan terakhir).',
            'ijazah.max' => 'Maksimal 5 file untuk ijazah.',
            'ijazah.*.mimes' => 'Setiap file ijazah harus berformat JPG, PNG, atau PDF.',
            'ijazah.*.max' => 'Ukuran setiap file ijazah maksimal 5 MB.',
            'parent_ktp.required' => 'Foto / scan KTP orang tua / wali wajib diunggah.',
            'parent_ktp.mimes' => 'File KTP orang tua harus berformat JPG, PNG, atau PDF.',
            'parent_ktp.max' => 'Ukuran file KTP orang tua maksimal 5 MB.',
            'payment_proof.required' => 'Bukti transfer pendaftaran wajib diunggah.',
            'payment_proof.mimes' => 'Bukti transfer harus berformat JPG, PNG, atau PDF.',
            'payment_proof.max' => 'Ukuran bukti transfer maksimal 5 MB.',
            'terms_accepted.accepted' => 'Kamu harus menyetujui Syarat dan Ketentuan Siswa LPK Saitama.',
            'declaration_accepted.accepted' => 'Kamu harus mencentang pernyataan kebenaran data sebelum mengirim.',
        ];

        foreach (Application::HEALTH_QUESTIONS as $question) {
            $messages[$question['note'].'.required_if'] = 'Mohon tuliskan penjelasan karena kamu memilih "Ya".';
        }

        return $messages;
    }

    /**
     * @return array<string, string>
     */
    public static function attributes(): array
    {
        return [
            'batch_id' => 'angkatan pendaftaran',
            'full_name' => 'nama lengkap',
            'phone' => 'nomor HP/WA',
            'email' => 'email aktif',
            'parent_name' => 'nama orang tua/wali',
            'parent_phone' => 'nomor telepon orang tua/wali',
            'parent_occupation' => 'pekerjaan orang tua/wali',
            'birth_place' => 'tempat lahir',
            'birth_date' => 'tanggal lahir',
            'province_code' => 'provinsi',
            'city_code' => 'kabupaten/kota',
            'district_code' => 'kecamatan',
            'village_code' => 'desa/kelurahan',
            'address' => 'alamat lengkap',
            'is_married' => 'status pernikahan',
            'gender' => 'jenis kelamin',
            'religion' => 'agama',
            'blood_type' => 'golongan darah',
            'social_media' => 'media sosial',
            'vision_status' => 'penglihatan',
            'dominant_hand' => 'tangan dominan',
            'height_cm' => 'tinggi badan',
            'weight_kg' => 'berat badan',
            'waist_cm' => 'lingkar pinggang',
            'drinks_alcohol' => 'kebiasaan minuman beralkohol',
            'smokes' => 'kebiasaan merokok',
            'educations.*.start_period' => 'bulan/tahun masuk sekolah',
            'educations.*.end_period' => 'bulan/tahun lulus sekolah',
            'educations.*.school_name' => 'nama sekolah/universitas & jurusan',
            'hobbies' => 'hobi',
            'motivation' => 'alasan/motivasi ikut IM Japan',
            'work_experiences.*.start_period' => 'bulan/tahun masuk kerja',
            'work_experiences.*.end_period' => 'bulan/tahun keluar kerja',
            'work_experiences.*.detail' => 'nama perusahaan & jabatan',
            'emergency_contacts.*.name' => 'nama kontak darurat',
            'emergency_contacts.*.relation' => 'hubungan kontak darurat',
            'emergency_contacts.*.age' => 'usia kontak darurat',
            'emergency_contacts.*.phone' => 'nomor HP/WA kontak darurat',
        ];
    }
}
