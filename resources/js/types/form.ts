export type YesNo = boolean | null;

export type SelectOption = {
    value: string;
    label: string;
};

export type HealthQuestionConfig = {
    flag: string;
    note: string;
    short: string;
    question: string;
};

export type SingleDocumentKey =
    | 'photo'
    | 'ktp'
    | 'kk'
    | 'akta'
    | 'parent_ktp'
    | 'payment_proof';

export type DocumentKey = SingleDocumentKey | 'ijazah';

export type DocumentTypeMeta = {
    key: DocumentKey;
    label: string;
    hint: string;
    accept: string;
    allows_pdf: boolean;
    multiple: boolean;
    max_files: number;
};

export type RegistrationFiles = {
    photo: File | null;
    ktp: File | null;
    kk: File | null;
    akta: File | null;
    ijazah: File[];
    parent_ktp: File | null;
    payment_proof: File | null;
};

export type EducationEntry = {
    start_period: string;
    end_period: string;
    school_name: string;
};

export type WorkExperienceEntry = {
    start_period: string;
    end_period: string;
    detail: string;
};

export type EmergencyContactEntry = {
    name: string;
    relation: string;
    age: string;
    phone: string;
};

export type RegistrationFormData = {
    website: string;
    batch_id: string;

    // Langkah 1: Identitas & Orang Tua
    full_name: string;
    phone: string;
    email: string;
    parent_name: string;
    parent_phone: string;
    parent_occupation: string;
    birth_place: string;
    birth_date: string;
    province_code: string;
    city_code: string;
    district_code: string;
    village_code: string;
    address: string;
    is_married: YesNo;
    gender: string;
    religion: string;
    blood_type: string;
    social_media: string;

    // Langkah 2: Fisik, Kebiasaan & 17 Pertanyaan Kesehatan
    vision_status: string;
    dominant_hand: string;
    height_cm: string;
    weight_kg: string;
    waist_cm: string;
    drinks_alcohol: YesNo;
    smokes: YesNo;

    has_surgery: YesNo;
    surgery_note: string;
    has_fracture: YesNo;
    fracture_note: string;
    has_sprain_dislocation: YesNo;
    sprain_dislocation_note: string;
    has_lump_keloid: YesNo;
    lump_keloid_note: string;
    has_scar: YesNo;
    scar_note: string;
    has_contagious_disease: YesNo;
    contagious_disease_note: string;
    has_serious_illness: YesNo;
    serious_illness_note: string;
    has_birthmark: YesNo;
    birthmark_note: string;
    has_internal_organ_disorder: YesNo;
    internal_organ_disorder_note: string;
    has_limb_disorder: YesNo;
    limb_disorder_note: string;
    has_physical_disability: YesNo;
    physical_disability_note: string;
    has_cavities: YesNo;
    cavities_note: string;
    has_eye_problem: YesNo;
    eye_problem_note: string;
    has_dentures: YesNo;
    dentures_note: string;
    has_tattoo: YesNo;
    tattoo_note: string;
    has_piercing: YesNo;
    piercing_note: string;
    takes_routine_medication: YesNo;
    routine_medication_note: string;

    // Langkah 3: Pendidikan, Minat, Pengalaman Kerja & Kontak Darurat
    educations: EducationEntry[];
    hobbies: string;
    japan_visit_history: string;
    motivation: string;
    work_experiences: WorkExperienceEntry[];
    emergency_contacts: EmergencyContactEntry[];

    // Langkah 4 & 5: Persetujuan
    terms_accepted: boolean;
    declaration_accepted: boolean;
};

export type RegistrationSuccessSummary = {
    reference: string;
    batch_label: string | null;
    full_name: string;
    phone: string;
    email: string;
    submitted_at: string;
    status_label: string;
};
