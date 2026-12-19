import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    MessageCircle,
    Printer,
} from 'lucide-react';
import DeleteApplicantPanel from '@/components/admin/delete-applicant-panel';
import DocumentGallery from '@/components/admin/document-gallery';
import StatusBadge from '@/components/admin/status-badge';
import StatusHistory from '@/components/admin/status-history';
import StatusPanel from '@/components/admin/status-panel';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime } from '@/lib/date';
import { whatsAppUrl } from '@/lib/phone';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as applicationsIndex } from '@/routes/dashboard/applications';
import type {
    AdminApplicationDetail,
    AdminDocumentGroup,
    StatusLogEntry,
    StatusTransition,
} from '@/types';

type Props = {
    application: AdminApplicationDetail;
    documents: AdminDocumentGroup[];
    transitions: StatusTransition[];
    logs: StatusLogEntry[];
};

export default function AdminApplicationShow({
    application,
    documents,
    transitions,
    logs,
}: Props) {
    const uploadedCount = documents.reduce(
        (sum, group) => sum + group.files.length,
        0,
    );
    const waText = `Halo ${application.full_name}, kami dari Admin LPK Saitama terkait pendaftaran Program IM Japan dengan nomor ${application.reference}.`;

    return (
        <div className="mx-auto grid w-full max-w-7xl gap-6 p-4 sm:p-6">
            <Head
                title={`${application.full_name} (${application.reference})`}
            />

            <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
                <div className="grid gap-1">
                    <Link
                        href={applicationsIndex()}
                        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke daftar pendaftar
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-bold tracking-tight">
                            {application.full_name}
                        </h1>
                        <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold">
                            {application.reference}
                        </span>
                        {application.batch_label && (
                            <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-xs font-semibold text-navy-800 dark:bg-navy-800 dark:text-sun-300">
                                {application.batch_label}
                            </span>
                        )}
                        <StatusBadge
                            status={application.status}
                            label={application.status_label}
                        />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Dikirim pada {formatDateTime(application.submitted_at)}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => window.print()}
                    >
                        <Printer className="size-4" />
                        Cetak Formulir
                    </Button>
                    <Button
                        asChild
                        className="bg-green-700 text-white hover:bg-green-800"
                    >
                        <a
                            href={whatsAppUrl(application.phone, waText)}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle className="size-4" />
                            WhatsApp Peserta
                        </a>
                    </Button>
                </div>
            </div>

            {/* Header khusus saat dicetak */}
            <div className="hidden border-b pb-4 print:block">
                <h1 className="text-xl font-bold">
                    FORMULIR PENDAFTARAN IM JAPAN — LPK SAITAMA MAGELANG
                </h1>
                <p className="text-sm">
                    No. Pendaftaran: {application.reference}
                    {application.batch_label
                        ? ` · ${application.batch_label}`
                        : ''}{' '}
                    · Tanggal Daftar: {formatDateTime(application.submitted_at)}
                </p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr] print:grid-cols-1">
                <div className="grid gap-6">
                    {/* Identitas & Orang Tua */}
                    <DetailCard title="Identitas Diri & Orang Tua / Wali">
                        <dl className="grid gap-4 text-sm sm:grid-cols-2">
                            <Pair
                                label="Nama Lengkap"
                                value={application.full_name}
                            />
                            <Pair
                                label="No. HP / WhatsApp"
                                value={application.phone_formatted}
                            />
                            <Pair
                                label="Email Aktif"
                                value={application.email}
                            />
                            <Pair
                                label="Tempat, Tanggal Lahir"
                                value={`${application.birth_place}, ${formatDate(application.birth_date)} (${application.age} tahun)`}
                            />
                            <Pair
                                label="Jenis Kelamin"
                                value={application.gender_label}
                            />
                            <Pair
                                label="Status Menikah"
                                value={application.is_married ? 'Ya' : 'Tidak'}
                            />
                            <Pair
                                label="Agama"
                                value={application.religion_label}
                            />
                            <Pair
                                label="Golongan Darah"
                                value={application.blood_type ?? '—'}
                            />
                            <Pair
                                label="Media Sosial"
                                value={application.social_media ?? '—'}
                            />
                            <Pair
                                label="Alamat Lengkap"
                                value={[
                                    application.address,
                                    application.region_full,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                wide
                            />
                            <Pair
                                label="Nama Orang Tua / Wali"
                                value={application.parent_name}
                            />
                            <Pair
                                label="No. Telp Orang Tua / Wali"
                                value={application.parent_phone_formatted}
                            />
                            <Pair
                                label="Pekerjaan Orang Tua / Wali"
                                value={application.parent_occupation}
                            />
                        </dl>
                    </DetailCard>

                    {/* Fisik & Kebiasaan */}
                    <DetailCard title="Kondisi Fisik & Kebiasaan">
                        <dl className="grid gap-4 text-sm sm:grid-cols-3">
                            <Pair
                                label="Tinggi Badan"
                                value={`${application.height_cm} cm`}
                            />
                            <Pair
                                label="Berat Badan"
                                value={`${application.weight_kg} kg`}
                            />
                            <Pair
                                label="Lingkar Pinggang"
                                value={`${application.waist_cm} cm`}
                            />
                            <Pair
                                label="Penglihatan"
                                value={application.vision_status_label}
                            />
                            <Pair
                                label="Tangan Dominan"
                                value={application.dominant_hand_label}
                            />
                            <Pair
                                label="Alkohol / Merokok"
                                value={`${application.drinks_alcohol ? 'Ya' : 'Tidak'} / ${application.smokes ? 'Ya' : 'Tidak'}`}
                            />
                        </dl>
                    </DetailCard>

                    {/* 17 Pertanyaan Kesehatan */}
                    <DetailCard
                        title={`Riwayat Kesehatan & Kesamaptaan (${application.health_flags_count} dijawab Ya)`}
                    >
                        <ul className="divide-y text-sm">
                            {application.health_questions.map((item) => (
                                <li
                                    key={item.key}
                                    className={cn(
                                        'grid gap-1 py-3 first:pt-0 last:pb-0',
                                        item.answer &&
                                            '-mx-2 rounded-lg bg-amber-50/80 px-2 dark:bg-amber-950/30',
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="font-medium text-foreground">
                                            {item.short}
                                        </span>
                                        {item.answer ? (
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold text-amber-950 dark:bg-amber-900 dark:text-amber-100">
                                                <AlertTriangle className="size-3" />
                                                Ya
                                            </span>
                                        ) : (
                                            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                                                <CheckCircle2 className="size-3.5 text-green-600" />
                                                Tidak
                                            </span>
                                        )}
                                    </div>
                                    {item.answer && item.note && (
                                        <p className="text-sm text-amber-950 dark:text-amber-200">
                                            {item.note}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </DetailCard>

                    {/* Riwayat Pendidikan, Minat, Pengalaman & Kontak Darurat */}
                    <DetailCard title="Riwayat Pendidikan, Minat & Pengalaman Kerja">
                        <div className="grid gap-5 text-sm">
                            <div>
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Riwayat Pendidikan
                                </p>
                                <ul className="mt-2 divide-y rounded-lg border">
                                    {application.educations.map((row, i) => (
                                        <li
                                            key={i}
                                            className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
                                        >
                                            <span className="font-medium">
                                                {row.school_name}
                                            </span>
                                            <span className="font-mono text-xs text-muted-foreground">
                                                {row.start_period} –{' '}
                                                {row.end_period}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <dl className="grid gap-4 sm:grid-cols-2">
                                <Pair
                                    label="Hobi"
                                    value={application.hobbies}
                                />
                                <Pair
                                    label="Pernah ke Jepang / Jenis Visa"
                                    value={
                                        application.japan_visit_history ??
                                        'Belum pernah'
                                    }
                                />
                                <Pair
                                    label="Alasan / Motivasi Ikut IM Japan"
                                    value={application.motivation}
                                    wide
                                />
                            </dl>

                            <div>
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Pengalaman Kerja
                                </p>
                                {application.work_experiences.length === 0 ? (
                                    <p className="mt-1 text-muted-foreground">
                                        Belum ada pengalaman kerja.
                                    </p>
                                ) : (
                                    <ul className="mt-2 divide-y rounded-lg border">
                                        {application.work_experiences.map(
                                            (row, i) => (
                                                <li
                                                    key={i}
                                                    className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
                                                >
                                                    <span className="font-medium">
                                                        {row.detail}
                                                    </span>
                                                    <span className="font-mono text-xs text-muted-foreground">
                                                        {row.start_period} –{' '}
                                                        {row.end_period}
                                                    </span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                            </div>

                            <div>
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Kontak Darurat (Selain Orang Tua/Wali)
                                </p>
                                <ul className="mt-2 divide-y rounded-lg border">
                                    {application.emergency_contacts.map(
                                        (row, i) => (
                                            <li
                                                key={i}
                                                className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
                                            >
                                                <span>
                                                    <strong>{row.name}</strong>{' '}
                                                    ({row.relation}, {row.age}{' '}
                                                    th)
                                                </span>
                                                <span className="font-mono text-xs">
                                                    {row.phone}
                                                </span>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>

                            <div className="border-t pt-3 text-xs text-muted-foreground">
                                Persetujuan S&amp;K (
                                {application.terms_title ?? 'Dokumen S&K'}
                                {application.terms_version
                                    ? ` ${application.terms_version}`
                                    : ''}
                                ) &amp; pernyataan kebenaran data disetujui pada{' '}
                                {formatDateTime(application.terms_accepted_at)}.
                            </div>
                        </div>
                    </DetailCard>
                </div>

                {/* Kolom Kanan: Berkas, Ubah Status, Riwayat & Hapus */}
                <div className="grid gap-6 print:hidden">
                    <DocumentGallery documents={documents} />
                    <StatusPanel
                        application={application}
                        transitions={transitions}
                    />
                    <StatusHistory logs={logs} />
                    <DeleteApplicantPanel
                        application={application}
                        documentCount={uploadedCount}
                    />
                </div>
            </div>
        </div>
    );
}

function DetailCard({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-xl border bg-card">
            <header className="border-b px-5 py-3">
                <h2 className="font-semibold">{title}</h2>
            </header>
            <div className="p-5">{children}</div>
        </section>
    );
}

function Pair({
    label,
    value,
    wide = false,
}: {
    label: string;
    value: string;
    wide?: boolean;
}) {
    return (
        <div className={wide ? 'sm:col-span-2' : undefined}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-medium whitespace-pre-line text-foreground">
                {value}
            </dd>
        </div>
    );
}

AdminApplicationShow.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Pendaftar', href: applicationsIndex() },
        { title: 'Detail Pendaftar', href: '#' },
    ],
};
