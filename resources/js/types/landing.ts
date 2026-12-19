export type Contact = {
    whatsapp: string;
    address: string;
    maps_url: string;
    links: {
        company: string;
        lpk: string;
        templates_drive: string;
    };
};

export type PublicBatch = {
    id: number;
    name: string;
    period_label: string | null;
    description: string | null;
    full_label: string;
};

export type PublicPaymentAccount = {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
    notes: string | null;
    is_placeholder: boolean;
};

export type PublicPaymentInfo = {
    registration_fee: number;
    payment_instructions: string;
    whatsapp_number: string;
    whatsapp_formatted: string;
    whatsapp_name: string;
    whatsapp_message_template: string;
    accounts: PublicPaymentAccount[];
};

export type TemplateKind = 'terms' | 'statement';

export type PublicTermsDocument = {
    id: number;
    kind: TemplateKind;
    kind_label: string;
    title: string;
    version_label: string | null;
    original_name: string;
    size_bytes: number;
    updated_at: string | null;
    preview_url: string;
    download_url: string;
};
