import type { DocumentKey } from './form';
import type { TemplateKind } from './landing';

export type ApplicationStatus =
    | 'submitted'
    | 'in_review'
    | 'accepted'
    | 'rejected';

export type AdminBatch = {
    id: number;
    name: string;
    period_label: string | null;
    description: string | null;
    full_label: string;
    is_open: boolean;
    sort_order: number;
    applications_count: number;
};

export type AdminApplicationRow = {
    ulid: string;
    reference: string;
    batch_name: string | null;
    batch_label: string | null;
    status: ApplicationStatus;
    status_label: string;
    full_name: string;
    email: string;
    phone: string;
    phone_formatted: string;
    gender: string;
    gender_label: string;
    age: number;
    city_name: string | null;
    province_name: string | null;
    health_flags_count: number;
    submitted_at: string;
};

export type AdminHealthAnswer = {
    key: string;
    short: string;
    question: string;
    answer: boolean;
    note: string | null;
};

export type AdminApplicationDetail = {
    ulid: string;
    reference: string;
    batch_name: string | null;
    batch_label: string | null;
    status: ApplicationStatus;
    status_label: string;
    submitted_at: string;
    status_changed_at: string | null;

    full_name: string;
    phone: string;
    phone_formatted: string;
    email: string;
    parent_name: string;
    parent_phone: string;
    parent_phone_formatted: string;
    parent_occupation: string;
    birth_place: string;
    birth_date: string;
    age: number;
    address: string;
    region_full: string;
    city_name: string | null;
    province_name: string | null;
    is_married: boolean;
    gender: string;
    gender_label: string;
    religion: string;
    religion_label: string;
    blood_type: string | null;
    social_media: string | null;

    vision_status: string;
    vision_status_label: string;
    dominant_hand: string;
    dominant_hand_label: string;
    height_cm: number;
    weight_kg: number;
    waist_cm: number;
    drinks_alcohol: boolean;
    smokes: boolean;
    health_flags_count: number;
    health_questions: AdminHealthAnswer[];

    educations: {
        start_period: string;
        end_period: string;
        school_name: string;
    }[];
    hobbies: string;
    japan_visit_history: string | null;
    motivation: string;
    work_experiences: {
        start_period: string;
        end_period: string;
        detail: string;
    }[];
    emergency_contacts: {
        name: string;
        relation: string;
        age: number;
        phone: string;
    }[];

    terms_title: string | null;
    terms_version: string | null;
    terms_accepted_at: string;
    declaration_accepted_at: string;
};

export type AdminDocumentFile = {
    id: number;
    original_name: string;
    mime: string;
    size_bytes: number;
    url: string;
    download_url: string;
};

export type AdminDocumentGroup = {
    type: DocumentKey;
    label: string;
    multiple: boolean;
    files: AdminDocumentFile[];
};

export type StatusTransition = {
    value: ApplicationStatus;
    label: string;
};

export type StatusLogEntry = {
    id: number;
    from_status: ApplicationStatus | null;
    from_label: string | null;
    to_status: ApplicationStatus;
    to_label: string;
    changed_by: string | null;
    note: string | null;
    created_at: string | null;
};

export type ApplicationFilterState = {
    q: string;
    status: string;
    gender: string;
    batch: string;
    from: string;
    to: string;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: PaginationLink[];
};

export type DashboardStats = {
    total: number;
    statuses: Record<ApplicationStatus, number>;
};

export type DailyTotal = {
    date: string;
    total: number;
};

export type CompositionItem = {
    value: string;
    label: string;
    total: number;
};

export type AdminPaymentAccount = {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
    notes: string | null;
    is_active: boolean;
    sort_order: number;
    is_placeholder: boolean;
};

export type AdminPaymentSetting = {
    registration_fee: number;
    payment_instructions: string;
    whatsapp_number: string;
    whatsapp_name: string;
    whatsapp_message_template: string;
    updated_at: string | null;
};

export type TemplateKindOption = {
    value: TemplateKind;
    label: string;
    default_title: string;
    description: string;
};

export type AdminTermsDocument = {
    id: number;
    kind: TemplateKind;
    kind_label: string;
    title: string;
    version_label: string | null;
    original_name: string;
    size_bytes: number;
    is_active: boolean;
    uploaded_by: string | null;
    created_at: string | null;
    preview_url: string;
    download_url: string;
};
