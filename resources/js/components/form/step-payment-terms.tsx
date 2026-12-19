import {
    Check,
    CheckSquare,
    Copy,
    CreditCard,
    Download,
    ExternalLink,
    Eye,
    FileText,
    FolderOpen,
    ImageUp,
    MessageCircle,
    Plus,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import TermsPdfPreview from '@/components/terms-pdf-preview';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatRupiah } from '@/lib/currency';
import {
    compressImage,
    formatSize,
    isAcceptedFile,
    isPdf,
    MAX_UPLOAD_BYTES,
} from '@/lib/documents';
import { whatsAppUrl } from '@/lib/phone';
import { PHYSICAL_CHECKLIST } from '@/lib/registration-form';
import type {
    Contact,
    DocumentKey,
    DocumentTypeMeta,
    PublicPaymentInfo,
    PublicTermsDocument,
    RegistrationFiles,
    RegistrationFormData,
    SingleDocumentKey,
} from '@/types';

type Props = {
    contact: Contact;
    data: RegistrationFormData;
    errors: Record<string, string>;
    payment: PublicPaymentInfo;
    terms: PublicTermsDocument | null;
    statement: PublicTermsDocument | null;
    documentTypes: Record<DocumentKey, DocumentTypeMeta>;
    files: RegistrationFiles;
    onChange: <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => void;
    onSingleFileChange: (key: SingleDocumentKey, file: File | null) => void;
    onIjazahChange: (files: File[]) => void;
    onFileError: (key: DocumentKey, message: string) => void;
};

const SINGLE_UPLOAD_ORDER: SingleDocumentKey[] = [
    'photo',
    'ktp',
    'kk',
    'akta',
    'parent_ktp',
    'payment_proof',
];

export default function StepPaymentTerms({
    contact,
    data,
    errors,
    payment,
    terms,
    statement,
    documentTypes,
    files,
    onChange,
    onSingleFileChange,
    onIjazahChange,
    onFileError,
}: Props) {
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [statementModalOpen, setStatementModalOpen] = useState(false);

    const copyAccount = async (id: number, accountNumber: string) => {
        try {
            await navigator.clipboard.writeText(accountNumber);
            setCopiedId(id);
            window.setTimeout(() => setCopiedId(null), 2000);
        } catch {
            // Abaikan bila browser memblokir clipboard
        }
    };

    const ijazahError =
        errors.ijazah ??
        Object.entries(errors).find(([key]) => key.startsWith('ijazah.'))?.[1];

    return (
        <div className="grid gap-6">
            {/* 1. Syarat & Ketentuan (PDF Dinamis) + Template Surat Pernyataan Siswa Baru */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        1. Syarat &amp; Ketentuan dan Template Resmi LPK Saitama
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Baca Syarat &amp; Ketentuan Siswa secara saksama serta
                        unduh template resmi untuk dicetak dan ditandatangani
                        bermaterai saat daftar ulang.
                    </p>
                </div>

                {terms ? (
                    <TermsPdfPreview
                        title={terms.title}
                        versionLabel={terms.version_label}
                        originalName={terms.original_name}
                        sizeBytes={terms.size_bytes}
                        previewUrl={terms.preview_url}
                        downloadUrl={terms.download_url}
                        heightClass="h-[400px] sm:h-[480px]"
                    />
                ) : (
                    <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                        Dokumen Syarat &amp; Ketentuan belum diunggah oleh
                        admin. Silakan hubungi admin WhatsApp untuk konfirmasi.
                    </p>
                )}

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-navy-200 bg-navy-50/60 p-4 dark:border-navy-700 dark:bg-navy-900/50">
                    <Checkbox
                        id="terms_accepted"
                        checked={data.terms_accepted}
                        onCheckedChange={(checked) =>
                            onChange('terms_accepted', checked === true)
                        }
                        className="mt-0.5"
                    />
                    <span className="text-sm leading-relaxed font-medium text-navy-900 dark:text-navy-100">
                        Saya (beserta orang tua/wali) telah membaca, memahami,
                        dan menyetujui seluruh isi{' '}
                        <strong>
                            {terms?.title ??
                                'Syarat dan Ketentuan Siswa LPK Saitama'}
                        </strong>
                        .
                    </span>
                </label>
                <InputError message={errors.terms_accepted} />

                {/* Template Surat Pernyataan Siswa Baru + Folder Google Drive */}
                <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between gap-3 rounded-lg border bg-background p-4">
                        <div className="flex items-start gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy-700 text-sun-400">
                                <FileText className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-navy-900 dark:text-white">
                                    {statement?.title ??
                                        'Surat Pernyataan Siswa Baru'}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Template resmi LPK Saitama (dicetak &amp;
                                    ditandatangani bermaterai bersama orang
                                    tua/wali).
                                </p>
                            </div>
                        </div>
                        {statement ? (
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setStatementModalOpen(true)}
                                >
                                    <Eye className="size-4" />
                                    Pratinjau PDF
                                </Button>
                                <Button type="button" size="sm" asChild>
                                    <a href={statement.download_url}>
                                        <Download className="size-4" />
                                        Unduh Template
                                    </a>
                                </Button>
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                Template belum diunggah admin.
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col justify-between gap-3 rounded-lg border bg-background p-4">
                        <div className="flex items-start gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sun-400 text-navy-900">
                                <FolderOpen className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-navy-900 dark:text-white">
                                    Folder Dokumen Pelengkap (Google Drive)
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Berisi Surat Izin Orang Tua, Rekomendasi
                                    RT/RW, Surat Belum Pernah Magang, Contoh
                                    Foto Keluarga, dll.
                                </p>
                            </div>
                        </div>
                        <div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                            >
                                <a
                                    href={contact.links.templates_drive}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="size-4" />
                                    Buka Folder Google Drive
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Informasi Pembayaran & Kontak Dinamis */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                            2. Informasi Pembayaran Pendaftaran
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Transfer biaya pendaftaran ke rekening resmi LPK
                            Saitama, lalu unggah bukti transfernya bersama
                            berkas di bawah.
                        </p>
                    </div>
                    <div className="rounded-xl border-2 border-navy-800 bg-sun-400 px-4 py-2 text-right text-navy-900">
                        <p className="text-[11px] font-bold tracking-wider uppercase">
                            Biaya Pendaftaran
                        </p>
                        <p className="text-xl font-extrabold">
                            {formatRupiah(payment.registration_fee)}
                        </p>
                    </div>
                </div>

                {payment.accounts.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                        {payment.accounts.map((account) => (
                            <div
                                key={account.id}
                                className="flex flex-col justify-between gap-3 rounded-xl border bg-navy-50/50 p-4 dark:bg-navy-900/50"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <CreditCard className="size-4 text-royal-600 dark:text-sun-400" />
                                        <span className="font-bold text-navy-900 dark:text-white">
                                            {account.bank_name}
                                        </span>
                                    </div>
                                    <p className="mt-2 font-mono text-lg font-extrabold tracking-wide text-navy-800 dark:text-sun-300">
                                        {account.account_number}
                                    </p>
                                    <p className="mt-0.5 text-sm font-medium text-foreground">
                                        a.n. {account.account_holder}
                                    </p>
                                    {account.notes && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {account.notes}
                                        </p>
                                    )}
                                </div>

                                {!account.is_placeholder && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-fit"
                                        onClick={() =>
                                            copyAccount(
                                                account.id,
                                                account.account_number,
                                            )
                                        }
                                    >
                                        {copiedId === account.id ? (
                                            <>
                                                <Check className="size-4 text-green-600" />
                                                Nomor Tersalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-4" />
                                                Salin No. Rekening
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {payment.payment_instructions && (
                    <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                        {payment.payment_instructions}
                    </div>
                )}

                <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50/70 p-4 sm:flex-row sm:items-center dark:border-green-900 dark:bg-green-950/30">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-green-800 uppercase dark:text-green-300">
                            Kontak Konfirmasi Pembayaran &amp; Soft File Foto
                        </p>
                        <p className="mt-0.5 font-bold text-foreground">
                            {payment.whatsapp_name} ·{' '}
                            {payment.whatsapp_formatted}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Hubungi admin resmi bila butuh konfirmasi transfer
                            atau pengiriman soft file pas foto.
                        </p>
                    </div>
                    <Button
                        type="button"
                        asChild
                        className="shrink-0 bg-green-700 text-white hover:bg-green-800"
                    >
                        <a
                            href={whatsAppUrl(
                                payment.whatsapp_number,
                                payment.whatsapp_message_template,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle className="size-4" />
                            Chat WhatsApp Admin
                        </a>
                    </Button>
                </div>
            </section>

            {/* 3. Unggah 7 Berkas Wajib (Online) */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        3. Unggah 7 Berkas Wajib Pendaftaran
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Foto dari kamera HP otomatis diperkecil agar ringan saat
                        dikirim. Pastikan tulisan pada dokumen terbaca jelas.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {SINGLE_UPLOAD_ORDER.map((key) => (
                        <FileDropCard
                            key={key}
                            fieldKey={key}
                            meta={documentTypes[key]}
                            file={files[key]}
                            error={errors[key]}
                            onSelect={(file) => onSingleFileChange(key, file)}
                            onError={(message) => onFileError(key, message)}
                        />
                    ))}
                </div>

                {/* Multi-file uploader untuk Ijazah SD sampai Pendidikan Terakhir */}
                <MultiIjazahDropCard
                    meta={documentTypes.ijazah}
                    files={files.ijazah}
                    error={ijazahError}
                    onChange={onIjazahChange}
                    onError={(message) => onFileError('ijazah', message)}
                />
            </section>

            {/* 4. Daftar Berkas Fisik saat Daftar Ulang / Masuk LPK */}
            <section className="grid gap-3 rounded-xl border border-dashed border-navy-300 bg-navy-50/40 p-5 sm:p-6 dark:border-navy-700 dark:bg-navy-900/30">
                <div className="flex items-start gap-3">
                    <CheckSquare className="mt-0.5 size-5 shrink-0 text-royal-600 dark:text-sun-400" />
                    <div>
                        <h2 className="font-bold text-navy-900 dark:text-white">
                            Daftar Kelengkapan Berkas Fisik (Dibawa Saat Daftar
                            Ulang / Masuk LPK)
                        </h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Selain berkas digital yang kamu unggah di atas,
                            siapkan berkas fisik berikut untuk diserahkan ke
                            kantor LPK Saitama:
                        </p>
                    </div>
                </div>

                <ol className="grid list-decimal gap-2 pl-5 text-sm text-navy-900 sm:grid-cols-2 dark:text-navy-100">
                    {PHYSICAL_CHECKLIST.map((item) => (
                        <li key={item} className="pl-1 leading-snug">
                            {item}
                        </li>
                    ))}
                </ol>
            </section>

            {/* Dialog Preview Surat Pernyataan Siswa Baru */}
            {statement && (
                <Dialog
                    open={statementModalOpen}
                    onOpenChange={setStatementModalOpen}
                >
                    <DialogContent className="grid max-w-[calc(100%-1rem)] gap-4 p-4 sm:max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>{statement.title}</DialogTitle>
                            <DialogDescription>
                                Unduh, cetak, isi data, lalu tandatangani di
                                atas materai bersama orang tua/wali untuk
                                diserahkan saat masuk LPK Saitama.
                            </DialogDescription>
                        </DialogHeader>
                        <TermsPdfPreview
                            title={statement.title}
                            versionLabel={statement.version_label}
                            originalName={statement.original_name}
                            sizeBytes={statement.size_bytes}
                            previewUrl={statement.preview_url}
                            downloadUrl={statement.download_url}
                            heightClass="h-[65vh]"
                        />
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

function FileDropCard({
    fieldKey,
    meta,
    file,
    error,
    onSelect,
    onError,
}: {
    fieldKey: SingleDocumentKey;
    meta: DocumentTypeMeta;
    file: File | null;
    error?: string;
    onSelect: (file: File | null) => void;
    onError: (message: string) => void;
}) {
    const inputId = useId();
    const [busy, setBusy] = useState(false);

    const previewUrl = useMemo(() => {
        if (!file || isPdf(file)) {
            return null;
        }

        return URL.createObjectURL(file);
    }, [file]);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const picked = event.target.files?.[0];
        event.target.value = '';

        if (!picked) {
            return;
        }

        if (!isAcceptedFile(picked, meta.allows_pdf)) {
            onError(
                meta.allows_pdf
                    ? 'Format harus JPG, PNG, atau PDF.'
                    : 'Format harus JPG atau PNG.',
            );

            return;
        }

        if (picked.size > MAX_UPLOAD_BYTES * 3) {
            onError('Ukuran file terlalu besar (maks. 5 MB).');

            return;
        }

        setBusy(true);

        try {
            const prepared = await compressImage(picked);

            if (prepared.size > MAX_UPLOAD_BYTES) {
                onError(
                    'Ukuran file masih melebihi 5 MB. Gunakan gambar/PDF yang lebih kecil.',
                );

                return;
            }

            onSelect(prepared);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-col justify-between gap-3 rounded-xl border p-4">
            <div>
                <p className="font-bold text-navy-900 dark:text-white">
                    {meta.label} <span className="text-destructive">*</span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                    {meta.hint}
                </p>
            </div>

            {file ? (
                <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={meta.label}
                            className="mx-auto max-h-40 rounded-md object-contain"
                        />
                    ) : (
                        <div className="flex items-center justify-center gap-2 rounded-md bg-background py-6 text-red-700 dark:text-red-400">
                            <FileText className="size-7" />
                            <span className="text-sm font-semibold">
                                Dokumen PDF
                            </span>
                        </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">
                                {file.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {formatSize(file.size)}
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                            >
                                <label
                                    htmlFor={inputId}
                                    className="cursor-pointer"
                                >
                                    Ganti
                                </label>
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8 text-destructive hover:text-destructive"
                                onClick={() => onSelect(null)}
                                aria-label={`Hapus ${meta.label}`}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                <label
                    htmlFor={inputId}
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-navy-200 bg-navy-50/40 px-4 py-6 text-center transition hover:border-navy-400 hover:bg-navy-50 dark:border-navy-700 dark:bg-navy-900/30 dark:hover:border-sun-400"
                >
                    {fieldKey === 'photo' ? (
                        <ImageUp className="size-7 text-navy-600 dark:text-sun-400" />
                    ) : (
                        <UploadCloud className="size-7 text-navy-600 dark:text-sun-400" />
                    )}
                    <span className="text-sm font-semibold text-navy-900 dark:text-white">
                        {busy ? 'Memproses file…' : 'Pilih atau ambil foto'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {meta.allows_pdf
                            ? 'JPG, PNG, atau PDF · maks. 5 MB'
                            : 'JPG atau PNG · maks. 5 MB'}
                    </span>
                </label>
            )}

            <input
                id={inputId}
                type="file"
                accept={meta.accept}
                onChange={handleChange}
                className="sr-only"
            />
            <InputError message={error} />
        </div>
    );
}

function MultiIjazahDropCard({
    meta,
    files,
    error,
    onChange,
    onError,
}: {
    meta: DocumentTypeMeta;
    files: File[];
    error?: string;
    onChange: (files: File[]) => void;
    onError: (message: string) => void;
}) {
    const inputId = useId();
    const [busy, setBusy] = useState(false);

    const handleAdd = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const pickedList = Array.from(event.target.files ?? []);
        event.target.value = '';

        if (pickedList.length === 0) {
            return;
        }

        const remaining = meta.max_files - files.length;

        if (remaining <= 0) {
            onError(`Maksimal ${meta.max_files} file untuk ijazah.`);

            return;
        }

        const toProcess = pickedList.slice(0, remaining);
        setBusy(true);

        try {
            const added: File[] = [];

            for (const picked of toProcess) {
                if (!isAcceptedFile(picked, true)) {
                    onError('Setiap file ijazah harus JPG, PNG, atau PDF.');

                    return;
                }

                if (picked.size > MAX_UPLOAD_BYTES * 3) {
                    onError('Ukuran tiap file ijazah maksimal 5 MB.');

                    return;
                }

                const prepared = await compressImage(picked);

                if (prepared.size > MAX_UPLOAD_BYTES) {
                    onError(
                        `File "${picked.name}" masih melebihi 5 MB. Perkecil file terlebih dahulu.`,
                    );

                    return;
                }

                added.push(prepared);
            }

            onChange([...files, ...added]);
        } finally {
            setBusy(false);
        }
    };

    const removeAt = (index: number) => {
        onChange(files.filter((_, idx) => idx !== index));
    };

    return (
        <div className="grid gap-3 rounded-xl border p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <p className="font-bold text-navy-900 dark:text-white">
                        {meta.label} <span className="text-destructive">*</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {meta.hint}
                    </p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    {files.length} / {meta.max_files} file
                </span>
            </div>

            {files.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {files.map((file, index) => (
                        <li
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <FileText className="size-4 shrink-0 text-navy-600 dark:text-sun-400" />
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold">
                                        {index + 1}. {file.name}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {formatSize(file.size)}
                                    </p>
                                </div>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-7 shrink-0 text-destructive hover:text-destructive"
                                onClick={() => removeAt(index)}
                                aria-label={`Hapus ${file.name}`}
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            {files.length < meta.max_files && (
                <label
                    htmlFor={inputId}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-navy-200 bg-navy-50/40 px-4 py-5 text-center transition hover:border-navy-400 hover:bg-navy-50 dark:border-navy-700 dark:bg-navy-900/30 dark:hover:border-sun-400"
                >
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-white">
                        <Plus className="size-4" />
                        {busy
                            ? 'Memproses file…'
                            : files.length === 0
                              ? 'Pilih file Ijazah SD, SMP, SMA/SMK…'
                              : 'Tambah file Ijazah lainnya'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        Bisa pilih beberapa foto sekaligus atau 1 file PDF
                        gabungan (maks. {meta.max_files} file, 5 MB/file)
                    </span>
                </label>
            )}

            <input
                id={inputId}
                type="file"
                accept={meta.accept}
                multiple
                onChange={handleAdd}
                className="sr-only"
            />
            <InputError message={error} />
        </div>
    );
}
