import { isValidPhone, normalizePhone } from '@/lib/phone';
import type {
    HealthQuestionConfig,
    RegistrationFiles,
    RegistrationFormData,
} from '@/types';

export const DRAFT_STORAGE_KEY = 'lpk-saitama-imjapan-registration-draft-v2';

export const FORM_STEPS = [
    { number: 1, title: 'Data Pribadi', short: 'Pribadi' },
    { number: 2, title: 'Fisik & Kesehatan', short: 'Fisik' },
    { number: 3, title: 'Pendidikan & Minat', short: 'Riwayat' },
    { number: 4, title: 'Berkas & Pembayaran', short: 'Berkas' },
    { number: 5, title: 'Periksa & Kirim', short: 'Kirim' },
] as const;

export const INITIAL_FILES: RegistrationFiles = {
    photo: null,
    ktp: null,
    kk: null,
    akta: null,
    ijazah: [],
    parent_ktp: null,
    payment_proof: null,
};

export const INITIAL_FORM_DATA: RegistrationFormData = {
    website: '',
    batch_id: '',

    full_name: '',
    phone: '',
    email: '',
    parent_name: '',
    parent_phone: '',
    parent_occupation: '',
    birth_place: '',
    birth_date: '',
    province_code: '',
    city_code: '',
    district_code: '',
    village_code: '',
    address: '',
    is_married: null,
    gender: '',
    religion: '',
    blood_type: '',
    social_media: '',

    vision_status: '',
    dominant_hand: '',
    height_cm: '',
    weight_kg: '',
    waist_cm: '',
    drinks_alcohol: null,
    smokes: null,

    has_surgery: null,
    surgery_note: '',
    has_fracture: null,
    fracture_note: '',
    has_sprain_dislocation: null,
    sprain_dislocation_note: '',
    has_lump_keloid: null,
    lump_keloid_note: '',
    has_scar: null,
    scar_note: '',
    has_contagious_disease: null,
    contagious_disease_note: '',
    has_serious_illness: null,
    serious_illness_note: '',
    has_birthmark: null,
    birthmark_note: '',
    has_internal_organ_disorder: null,
    internal_organ_disorder_note: '',
    has_limb_disorder: null,
    limb_disorder_note: '',
    has_physical_disability: null,
    physical_disability_note: '',
    has_cavities: null,
    cavities_note: '',
    has_eye_problem: null,
    eye_problem_note: '',
    has_dentures: null,
    dentures_note: '',
    has_tattoo: null,
    tattoo_note: '',
    has_piercing: null,
    piercing_note: '',
    takes_routine_medication: null,
    routine_medication_note: '',

    educations: [{ start_period: '', end_period: '', school_name: '' }],
    hobbies: '',
    japan_visit_history: '',
    motivation: '',
    work_experiences: [],
    emergency_contacts: [{ name: '', relation: '', age: '', phone: '' }],

    terms_accepted: false,
    declaration_accepted: false,
};

/** Daftar kelengkapan berkas fisik yang dibawa saat daftar ulang di kantor LPK Saitama. */
export const PHYSICAL_CHECKLIST = [
    'Fotokopi KTP siswa',
    'Fotokopi Kartu Keluarga (KK)',
    'Fotokopi Akta Kelahiran',
    'Fotokopi Ijazah SD sampai pendidikan terakhir',
    'Pas foto cetak ukuran 3×4 (3 lembar) background merah',
    'Pas foto cetak ukuran 2×3 (3 lembar) background merah',
    'Soft file pas foto background merah (sudah diunggah di formulir; kirim juga ke WA Admin bila diminta)',
    'Fotokopi KTP Orang Tua / Wali',
    'Surat Pernyataan Siswa Baru (unduh template LPK Saitama, cetak & tandatangani bermaterai)',
    'Syarat dan Ketentuan LPK Saitama (unduh template LPK Saitama, cetak & tandatangani bermaterai)',
];

export type RegionNames = {
    province?: string;
    city?: string;
    district?: string;
    village?: string;
};

type SavedDraft = {
    data: Partial<RegistrationFormData>;
    step: number;
    reached: number;
    regionNames: RegionNames;
    savedAt: string;
};

export function loadSavedDraft(): SavedDraft | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);

        if (!raw) {
            return null;
        }

        const parsed = JSON.parse(raw) as SavedDraft;

        if (!parsed || typeof parsed !== 'object' || !parsed.data) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}

export function saveDraft(draft: SavedDraft): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
        // Abaikan jika storage browser penuh / mode privat terbatas.
    }
}

export function clearSavedDraft(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
        // Abaikan
    }
}

export function readHealthNote(
    data: RegistrationFormData,
    key: string,
): string {
    const value = data[key as keyof RegistrationFormData];

    return typeof value === 'string' ? value : '';
}

/** Validasi ringan per langkah sebelum tombol "Lanjut" ditekan. */
export function validateStep(
    step: number,
    data: RegistrationFormData,
    healthQuestions: HealthQuestionConfig[],
    files: RegistrationFiles,
): Record<string, string> {
    const errors: Record<string, string> = {};

    if (step === 1) {
        if (!data.batch_id) {
            errors.batch_id = 'Pilih angkatan pendaftaran terlebih dahulu.';
        }

        if (data.full_name.trim().length < 3) {
            errors.full_name = 'Nama lengkap minimal 3 karakter.';
        }

        if (!isValidPhone(normalizePhone(data.phone))) {
            errors.phone =
                'Masukkan nomor HP/WA Indonesia yang valid (diawali 08).';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            errors.email = 'Masukkan alamat email aktif yang valid.';
        }

        if (data.parent_name.trim().length < 3) {
            errors.parent_name = 'Nama orang tua/wali minimal 3 karakter.';
        }

        if (!isValidPhone(normalizePhone(data.parent_phone))) {
            errors.parent_phone =
                'Masukkan nomor telepon orang tua/wali yang valid (diawali 08).';
        }

        if (!data.parent_occupation.trim()) {
            errors.parent_occupation = 'Pekerjaan orang tua/wali wajib diisi.';
        }

        if (!data.birth_place.trim()) {
            errors.birth_place = 'Tempat lahir wajib diisi.';
        }

        if (!data.birth_date) {
            errors.birth_date = 'Tanggal lahir wajib diisi lengkap.';
        }

        if (data.is_married === null) {
            errors.is_married = 'Pilih status pernikahan.';
        }

        if (!data.gender) {
            errors.gender = 'Pilih jenis kelamin.';
        }

        if (!data.religion) {
            errors.religion = 'Pilih agama.';
        }

        if (!data.province_code) {
            errors.province_code = 'Pilih provinsi.';
        }

        if (!data.city_code) {
            errors.city_code = 'Pilih kabupaten/kota.';
        }

        if (data.address.trim().length < 5) {
            errors.address = 'Tuliskan alamat lengkap minimal 5 karakter.';
        }
    }

    if (step === 2) {
        if (!data.vision_status) {
            errors.vision_status = 'Pilih kondisi penglihatan.';
        }

        if (!data.dominant_hand) {
            errors.dominant_hand = 'Pilih tangan dominan.';
        }

        const height = Number(data.height_cm);

        if (
            !data.height_cm ||
            Number.isNaN(height) ||
            height < 120 ||
            height > 220
        ) {
            errors.height_cm = 'Isi tinggi badan yang wajar (120–220 cm).';
        }

        const weight = Number(data.weight_kg.replace(',', '.'));

        if (
            !data.weight_kg ||
            Number.isNaN(weight) ||
            weight < 30 ||
            weight > 200
        ) {
            errors.weight_kg = 'Isi berat badan yang wajar (30–200 kg).';
        }

        const waist = Number(data.waist_cm);

        if (
            !data.waist_cm ||
            Number.isNaN(waist) ||
            waist < 45 ||
            waist > 180
        ) {
            errors.waist_cm = 'Isi lingkar pinggang yang wajar (45–180 cm).';
        }

        if (data.drinks_alcohol === null) {
            errors.drinks_alcohol = 'Pilih Ya atau Tidak.';
        }

        if (data.smokes === null) {
            errors.smokes = 'Pilih Ya atau Tidak.';
        }

        for (const item of healthQuestions) {
            const answer = data[item.flag as keyof RegistrationFormData];
            const note = readHealthNote(data, item.note).trim();

            if (answer === null) {
                errors[item.flag] = 'Pilih Ya atau Tidak.';
            } else if (answer === true && note === '') {
                errors[item.note] =
                    'Mohon tuliskan penjelasan karena kamu memilih "Ya".';
            }
        }
    }

    if (step === 3) {
        if (data.educations.length === 0) {
            errors.educations = 'Tambahkan minimal 1 riwayat pendidikan.';
        }

        data.educations.forEach((row, index) => {
            if (!row.start_period.trim()) {
                errors[`educations.${index}.start_period`] =
                    'Wajib diisi (mis. 07/2019).';
            }

            if (!row.end_period.trim()) {
                errors[`educations.${index}.end_period`] =
                    'Wajib diisi (mis. 05/2022).';
            }

            if (!row.school_name.trim()) {
                errors[`educations.${index}.school_name`] =
                    'Nama sekolah & jurusan wajib diisi.';
            }
        });

        if (!data.hobbies.trim()) {
            errors.hobbies = 'Hobi wajib diisi.';
        }

        if (data.motivation.trim().length < 10) {
            errors.motivation =
                'Tuliskan alasan/motivasi ikut IM Japan minimal 10 karakter.';
        }

        data.work_experiences.forEach((row, index) => {
            const hasAny =
                row.start_period.trim() ||
                row.end_period.trim() ||
                row.detail.trim();

            if (hasAny) {
                if (!row.start_period.trim()) {
                    errors[`work_experiences.${index}.start_period`] =
                        'Wajib diisi.';
                }

                if (!row.end_period.trim()) {
                    errors[`work_experiences.${index}.end_period`] =
                        'Wajib diisi.';
                }

                if (!row.detail.trim()) {
                    errors[`work_experiences.${index}.detail`] =
                        'Nama perusahaan & jabatan wajib diisi.';
                }
            }
        });

        if (data.emergency_contacts.length === 0) {
            errors.emergency_contacts =
                'Tambahkan minimal 1 kontak darurat selain orang tua/wali.';
        }

        data.emergency_contacts.forEach((row, index) => {
            if (row.name.trim().length < 2) {
                errors[`emergency_contacts.${index}.name`] =
                    'Nama wajib diisi.';
            }

            if (!row.relation.trim()) {
                errors[`emergency_contacts.${index}.relation`] =
                    'Hubungan wajib diisi.';
            }

            const age = Number(row.age);

            if (!row.age || Number.isNaN(age) || age < 12 || age > 100) {
                errors[`emergency_contacts.${index}.age`] =
                    'Isi usia (12–100).';
            }

            if (!isValidPhone(normalizePhone(row.phone))) {
                errors[`emergency_contacts.${index}.phone`] =
                    'Nomor HP/WA tidak valid (diawali 08).';
            }
        });
    }

    if (step === 4) {
        if (!data.terms_accepted) {
            errors.terms_accepted =
                'Centang persetujuan Syarat & Ketentuan Siswa LPK Saitama.';
        }

        if (!files.photo) {
            errors.photo =
                'Pas Foto soft file (background merah) wajib diunggah.';
        }

        if (!files.ktp) {
            errors.ktp = 'Foto / scan KTP siswa wajib diunggah.';
        }

        if (!files.kk) {
            errors.kk = 'Foto / scan Kartu Keluarga (KK) wajib diunggah.';
        }

        if (!files.akta) {
            errors.akta = 'Foto / scan Akta Kelahiran wajib diunggah.';
        }

        if (files.ijazah.length === 0) {
            errors.ijazah =
                'Unggah minimal 1 file Ijazah (SD sampai pendidikan terakhir).';
        }

        if (!files.parent_ktp) {
            errors.parent_ktp =
                'Foto / scan KTP Orang Tua / Wali wajib diunggah.';
        }

        if (!files.payment_proof) {
            errors.payment_proof =
                'Bukti Transfer biaya pendaftaran wajib diunggah.';
        }
    }

    if (step === 5) {
        if (!data.declaration_accepted) {
            errors.declaration_accepted =
                'Centang pernyataan kebenaran data sebelum mengirim.';
        }
    }

    return errors;
}

export function stepForErrorKey(key: string): number {
    if (
        [
            'batch_id',
            'full_name',
            'phone',
            'email',
            'parent_name',
            'parent_phone',
            'parent_occupation',
            'birth_place',
            'birth_date',
            'province_code',
            'city_code',
            'district_code',
            'village_code',
            'address',
            'is_married',
            'gender',
            'religion',
            'blood_type',
            'social_media',
        ].includes(key)
    ) {
        return 1;
    }

    if (
        key.startsWith('has_') ||
        key.endsWith('_note') ||
        [
            'vision_status',
            'dominant_hand',
            'height_cm',
            'weight_kg',
            'waist_cm',
            'drinks_alcohol',
            'smokes',
            'takes_routine_medication',
        ].includes(key)
    ) {
        return 2;
    }

    if (
        key.startsWith('educations') ||
        key.startsWith('work_experiences') ||
        key.startsWith('emergency_contacts') ||
        ['hobbies', 'japan_visit_history', 'motivation'].includes(key)
    ) {
        return 3;
    }

    if (
        key.startsWith('ijazah') ||
        [
            'terms_accepted',
            'photo',
            'ktp',
            'kk',
            'akta',
            'parent_ktp',
            'payment_proof',
        ].includes(key)
    ) {
        return 4;
    }

    return 5;
}
