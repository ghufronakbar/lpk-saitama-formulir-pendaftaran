import { Head } from '@inertiajs/react';
import { ExternalLink, FileWarning, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import PrimaryCta from '@/components/landing/primary-cta';
import TermsPdfPreview from '@/components/terms-pdf-preview';
import { Button } from '@/components/ui/button';
import PublicLayout from '@/layouts/public-layout';
import { cn } from '@/lib/utils';
import type { Contact, PublicTermsDocument } from '@/types';

type Props = {
    contact: Contact;
    terms: PublicTermsDocument | null;
    statement: PublicTermsDocument | null;
};

export default function TermsPage({ contact, terms, statement }: Props) {
    const [tab, setTab] = useState<'terms' | 'statement'>('terms');
    const activeDoc = tab === 'terms' ? terms : statement;

    return (
        <PublicLayout contact={contact}>
            <Head title="Syarat & Ketentuan dan Template Resmi" />
            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-10 sm:py-16">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-royal-600 uppercase dark:text-sun-400">
                            Dokumen Resmi LPK Saitama
                        </p>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl dark:text-white">
                            Syarat &amp; Ketentuan dan Template Siswa
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                            Pelajari dokumen Syarat &amp; Ketentuan Siswa serta
                            unduh template Surat Pernyataan Siswa Baru sebelum
                            mendaftar.
                        </p>
                    </div>
                    <PrimaryCta
                        size="md"
                        label="Isi Formulir Pendaftaran"
                        className="shrink-0"
                    />
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setTab('terms')}
                            className={cn(
                                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                                tab === 'terms'
                                    ? 'bg-navy-700 text-white dark:bg-sun-400 dark:text-navy-950'
                                    : 'bg-muted text-muted-foreground hover:text-foreground',
                            )}
                        >
                            Syarat &amp; Ketentuan Siswa
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('statement')}
                            className={cn(
                                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                                tab === 'statement'
                                    ? 'bg-navy-700 text-white dark:bg-sun-400 dark:text-navy-950'
                                    : 'bg-muted text-muted-foreground hover:text-foreground',
                            )}
                        >
                            Surat Pernyataan Siswa Baru
                        </button>
                    </div>

                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={contact.links.templates_drive}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <FolderOpen className="size-4" />
                            Folder Template Google Drive
                            <ExternalLink className="size-3.5" />
                        </a>
                    </Button>
                </div>

                <div className="mt-6">
                    {activeDoc ? (
                        <TermsPdfPreview
                            title={activeDoc.title}
                            versionLabel={activeDoc.version_label}
                            originalName={activeDoc.original_name}
                            sizeBytes={activeDoc.size_bytes}
                            previewUrl={activeDoc.preview_url}
                            downloadUrl={activeDoc.download_url}
                            heightClass="h-[68vh] min-h-[500px]"
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
                            <FileWarning className="size-10 text-muted-foreground" />
                            <p className="font-semibold">
                                Dokumen belum tersedia.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Silakan hubungi admin LPK Saitama melalui
                                WhatsApp untuk informasi lengkap.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
