import { Head, Link } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    Copy,
    Download,
    ExternalLink,
    Home,
    MessageCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import PublicLayout from '@/layouts/public-layout';
import { formatDateTime } from '@/lib/date';
import { whatsAppUrl } from '@/lib/phone';
import { PHYSICAL_CHECKLIST } from '@/lib/registration-form';
import { home } from '@/routes';
import type {
    Contact,
    PublicPaymentInfo,
    PublicTermsDocument,
    RegistrationSuccessSummary,
} from '@/types';

type Props = {
    contact: Contact;
    payment: PublicPaymentInfo;
    terms: PublicTermsDocument | null;
    statement: PublicTermsDocument | null;
    summary: RegistrationSuccessSummary;
};

export default function RegistrationSuccessPage({
    contact,
    payment,
    terms,
    statement,
    summary,
}: Props) {
    const [copied, setCopied] = useState(false);

    const batchLine = summary.batch_label
        ? `\nAngkatan: ${summary.batch_label}`
        : '';
    const confirmMessage = `${payment.whatsapp_message_template}\n\nNo. Pendaftaran: ${summary.reference}${batchLine}\nNama: ${summary.full_name}\nNo. HP: ${summary.phone}`;

    const copyReference = async () => {
        try {
            await navigator.clipboard.writeText(summary.reference);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // Abaikan
        }
    };

    return (
        <PublicLayout contact={contact}>
            <Head title="Pendaftaran Diterima" />

            <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8 sm:py-16">
                <div className="rounded-3xl border bg-card p-6 text-center shadow-sm sm:p-10">
                    <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                        <CheckCircle2 className="size-9" />
                    </span>

                    <h1 className="mt-5 text-2xl font-extrabold text-navy-900 sm:text-3xl dark:text-white">
                        Pendaftaranmu Berhasil Dikirim!
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Terima kasih, <strong>{summary.full_name}</strong>. Tim
                        LPK Saitama akan memeriksa seluruh berkas dan bukti
                        transfermu, lalu menghubungimu lewat WhatsApp.
                    </p>

                    <div className="mt-6 rounded-2xl border-2 border-navy-800 bg-sun-400/90 p-5 text-navy-900">
                        <p className="text-xs font-bold tracking-wider uppercase">
                            Nomor Pendaftaranmu
                        </p>
                        <div className="mt-1 flex items-center justify-center gap-3">
                            <span className="font-mono text-2xl font-black tracking-wider sm:text-3xl">
                                {summary.reference}
                            </span>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={copyReference}
                            >
                                {copied ? (
                                    <>
                                        <Check className="size-4 text-green-700" />
                                        Tersalin
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-4" />
                                        Salin
                                    </>
                                )}
                            </Button>
                        </div>
                        {summary.batch_label && (
                            <p className="mt-2 text-sm font-extrabold text-navy-900">
                                {summary.batch_label}
                            </p>
                        )}
                        <p className="mt-1 text-xs font-medium text-navy-800">
                            Simpan atau tangkap layar nomor pendaftaran ini
                            sebagai bukti registrasi.
                        </p>
                    </div>

                    <dl className="mt-6 grid gap-3 rounded-xl border bg-muted/30 p-4 text-left text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                Status
                            </dt>
                            <dd className="font-semibold text-foreground">
                                {summary.status_label}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                Waktu Pengiriman
                            </dt>
                            <dd className="font-semibold text-foreground">
                                {formatDateTime(summary.submitted_at)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                No. HP / WhatsApp
                            </dt>
                            <dd className="font-semibold text-foreground">
                                {summary.phone}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                Email
                            </dt>
                            <dd className="truncate font-semibold text-foreground">
                                {summary.email}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 rounded-xl border bg-navy-50/50 p-4 text-left text-sm dark:bg-navy-900/40">
                        <p className="font-bold text-navy-900 dark:text-white">
                            Siapkan Berkas Fisik Saat Masuk / Daftar Ulang:
                        </p>
                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-muted-foreground">
                            {PHYSICAL_CHECKLIST.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ol>
                    </div>

                    <div className="mt-7 flex flex-col gap-3">
                        <Button
                            size="lg"
                            asChild
                            className="w-full bg-green-700 text-white hover:bg-green-800"
                        >
                            <a
                                href={whatsAppUrl(
                                    payment.whatsapp_number,
                                    confirmMessage,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MessageCircle className="size-5" />
                                Konfirmasi ke {payment.whatsapp_name} via
                                WhatsApp
                            </a>
                        </Button>

                        <div className="flex flex-wrap justify-center gap-2">
                            {statement && (
                                <Button variant="outline" size="sm" asChild>
                                    <a href={statement.download_url}>
                                        <Download className="size-4" />
                                        Unduh Surat Pernyataan
                                    </a>
                                </Button>
                            )}
                            {terms && (
                                <Button variant="outline" size="sm" asChild>
                                    <a href={terms.download_url}>
                                        <Download className="size-4" />
                                        Unduh Syarat &amp; Ketentuan
                                    </a>
                                </Button>
                            )}
                            <Button variant="outline" size="sm" asChild>
                                <a
                                    href={contact.links.templates_drive}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="size-4" />
                                    Folder Template Drive
                                </a>
                            </Button>
                        </div>

                        <Button variant="ghost" size="sm" asChild>
                            <Link href={home()}>
                                <Home className="size-4" />
                                Kembali ke Beranda
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
