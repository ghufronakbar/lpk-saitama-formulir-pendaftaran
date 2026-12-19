import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Download,
    ExternalLink,
    FileUp,
    FolderOpen,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Field, NativeSelect } from '@/components/form/fields';
import TermsPdfPreview from '@/components/terms-pdf-preview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/date';
import { formatSize } from '@/lib/documents';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import {
    activate as termsActivate,
    destroy as termsDestroy,
    index as termsIndex,
    store as termsStore,
} from '@/routes/dashboard/terms';
import type {
    AdminTermsDocument,
    TemplateKind,
    TemplateKindOption,
} from '@/types';

type Props = {
    kinds: TemplateKindOption[];
    activeByKind: Record<TemplateKind, AdminTermsDocument | null>;
    documents: AdminTermsDocument[];
    templatesDriveUrl: string;
};

export default function AdminTermsIndex({
    kinds,
    activeByKind,
    documents,
    templatesDriveUrl,
}: Props) {
    const [selectedTab, setSelectedTab] = useState<TemplateKind>('terms');

    const form = useForm<{
        kind: TemplateKind;
        title: string;
        version_label: string;
        file: File | null;
    }>({
        kind: 'terms',
        title:
            activeByKind.terms?.title ??
            'Syarat dan Ketentuan Siswa LPK Saitama',
        version_label: '',
        file: null,
    });

    const handleKindSelect = (nextKind: TemplateKind) => {
        const option = kinds.find((k) => k.value === nextKind);
        form.setData({
            ...form.data,
            kind: nextKind,
            title:
                activeByKind[nextKind]?.title ??
                option?.default_title ??
                form.data.title,
        });
        setSelectedTab(nextKind);
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(termsStore.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData('version_label', '');
                form.setData('file', null);
            },
        });
    };

    const handleActivate = (doc: AdminTermsDocument) => {
        router.patch(termsActivate.url(doc.id), {}, { preserveScroll: true });
    };

    const handleDelete = (doc: AdminTermsDocument) => {
        if (!window.confirm(`Hapus arsip dokumen "${doc.title}"?`)) {
            return;
        }

        router.delete(termsDestroy.url(doc.id), { preserveScroll: true });
    };

    const activePreview = activeByKind[selectedTab];
    const filteredDocs = documents.filter((doc) => doc.kind === selectedTab);

    return (
        <div className="mx-auto grid w-full max-w-5xl gap-6 p-4 sm:p-6">
            <Head title="Dokumen Template & Syarat Ketentuan" />

            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Dokumen Template &amp; Syarat Ketentuan (PDF Dinamis)
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola file PDF resmi yang tampil sebagai pratinjau
                        langsung dan tombol unduh di formulir pendaftaran.
                    </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                    <a
                        href={templatesDriveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <FolderOpen className="size-4" />
                        Folder Google Drive Template
                        <ExternalLink className="size-3.5" />
                    </a>
                </Button>
            </div>

            {/* Form Upload Versi PDF Baru */}
            <form
                onSubmit={submit}
                className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6"
            >
                <div>
                    <h2 className="text-lg font-bold">Unggah Versi PDF Baru</h2>
                    <p className="text-sm text-muted-foreground">
                        Pilih jenis dokumen (Syarat &amp; Ketentuan atau Surat
                        Pernyataan Siswa Baru). Versi baru otomatis diaktifkan.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-[14rem_1fr_9rem]">
                    <Field
                        id="terms_kind"
                        label="Jenis Dokumen"
                        error={form.errors.kind}
                    >
                        <NativeSelect
                            id="terms_kind"
                            value={form.data.kind}
                            onChange={(e) =>
                                handleKindSelect(e.target.value as TemplateKind)
                            }
                        >
                            {kinds.map((k) => (
                                <option key={k.value} value={k.value}>
                                    {k.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </Field>

                    <Field
                        id="terms_title"
                        label="Judul Dokumen"
                        error={form.errors.title}
                    >
                        <Input
                            id="terms_title"
                            className="h-11"
                            value={form.data.title}
                            onChange={(e) =>
                                form.setData('title', e.target.value)
                            }
                        />
                    </Field>

                    <Field
                        id="version_label"
                        label="Versi"
                        optional
                        error={form.errors.version_label}
                    >
                        <Input
                            id="version_label"
                            className="h-11"
                            value={form.data.version_label}
                            onChange={(e) =>
                                form.setData('version_label', e.target.value)
                            }
                            placeholder="v1.1"
                        />
                    </Field>
                </div>

                <Field
                    id="terms_file"
                    label="File PDF (maks. 10 MB)"
                    error={form.errors.file}
                >
                    <Input
                        id="terms_file"
                        type="file"
                        accept="application/pdf"
                        className="h-11 cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-navy-700 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                        onChange={(e) =>
                            form.setData('file', e.target.files?.[0] ?? null)
                        }
                    />
                </Field>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={form.processing || !form.data.file}
                    >
                        {form.processing ? (
                            <Spinner />
                        ) : (
                            <FileUp className="size-4" />
                        )}
                        Unggah &amp; Aktifkan
                    </Button>
                </div>
            </form>

            {/* Tab Pemilih Jenis Dokumen untuk Pratinjau & Riwayat */}
            <div className="flex flex-wrap gap-2 border-b pb-3">
                {kinds.map((k) => (
                    <button
                        key={k.value}
                        type="button"
                        onClick={() => setSelectedTab(k.value)}
                        className={cn(
                            'rounded-lg px-4 py-2 text-sm font-semibold transition',
                            selectedTab === k.value
                                ? 'bg-navy-700 text-white dark:bg-sun-400 dark:text-navy-950'
                                : 'bg-muted text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {k.label}
                    </button>
                ))}
            </div>

            {/* Preview PDF Aktif */}
            {activePreview ? (
                <section className="grid gap-3">
                    <h2 className="text-lg font-bold">
                        Pratinjau Aktif: {activePreview.kind_label}
                    </h2>
                    <TermsPdfPreview
                        title={activePreview.title}
                        versionLabel={activePreview.version_label}
                        originalName={activePreview.original_name}
                        sizeBytes={activePreview.size_bytes}
                        previewUrl={activePreview.preview_url}
                        downloadUrl={activePreview.download_url}
                        heightClass="h-[520px]"
                    />
                </section>
            ) : (
                <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    Belum ada dokumen aktif untuk kategori ini. Unggah PDF di
                    atas.
                </p>
            )}

            {/* Riwayat Versi */}
            <section className="rounded-xl border bg-card">
                <header className="border-b px-5 py-3.5">
                    <h2 className="font-semibold">
                        Riwayat Versi ({filteredDocs.length})
                    </h2>
                </header>

                {filteredDocs.length === 0 ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">
                        Belum ada dokumen yang tersimpan untuk jenis ini.
                    </p>
                ) : (
                    <ul className="divide-y">
                        {filteredDocs.map((doc) => (
                            <li
                                key={doc.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold">
                                            {doc.title}
                                        </p>
                                        {doc.version_label && (
                                            <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
                                                {doc.version_label}
                                            </span>
                                        )}
                                        {doc.is_active && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                                                <CheckCircle2 className="size-3" />
                                                Aktif
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {doc.original_name} ·{' '}
                                        {formatSize(doc.size_bytes)}
                                        {doc.created_at &&
                                            ` · Diunggah ${formatDateTime(doc.created_at)}`}
                                        {doc.uploaded_by &&
                                            ` oleh ${doc.uploaded_by}`}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <a
                                            href={doc.preview_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <ExternalLink className="size-3.5" />
                                            Buka
                                        </a>
                                    </Button>
                                    <Button variant="outline" size="sm" asChild>
                                        <a href={doc.download_url}>
                                            <Download className="size-3.5" />
                                            Unduh
                                        </a>
                                    </Button>
                                    {!doc.is_active && (
                                        <>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    handleActivate(doc)
                                                }
                                            >
                                                Aktifkan
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    handleDelete(doc)
                                                }
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

AdminTermsIndex.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Dokumen & S&K', href: termsIndex() },
    ],
};
