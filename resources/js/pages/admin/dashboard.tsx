import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    CircleCheck,
    CircleX,
    CreditCard,
    FileText,
    Hourglass,
    SearchCheck,
    UsersRound,
} from 'lucide-react';
import BarList from '@/components/admin/bar-list';
import DailyChart from '@/components/admin/daily-chart';
import StatusBadge from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/date';
import { dashboard } from '@/routes';
import {
    index as applicationsIndex,
    show as applicationShow,
} from '@/routes/dashboard/applications';
import { index as batchesIndex } from '@/routes/dashboard/batches';
import { edit as paymentEdit } from '@/routes/dashboard/payment';
import { index as termsIndex } from '@/routes/dashboard/terms';
import type {
    AdminApplicationRow,
    CompositionItem,
    DailyTotal,
    DashboardStats,
} from '@/types';

type Props = {
    stats: DashboardStats;
    alerts: {
        payment_needs_setup: boolean;
        terms_missing: boolean;
        no_open_batch: boolean;
    };
    daily: DailyTotal[];
    gender: CompositionItem[];
    topProvinces: CompositionItem[];
    recent: AdminApplicationRow[];
};

export default function AdminDashboard({
    stats,
    alerts,
    daily,
    gender,
    topProvinces,
    recent,
}: Props) {
    const cards = [
        {
            label: 'Total Pendaftar',
            value: stats.total,
            icon: UsersRound,
            href: applicationsIndex.url(),
        },
        {
            label: 'Menunggu Verifikasi',
            value: stats.statuses.submitted,
            icon: Hourglass,
            href: applicationsIndex.url({ query: { status: 'submitted' } }),
        },
        {
            label: 'Sedang Diproses',
            value: stats.statuses.in_review,
            icon: SearchCheck,
            href: applicationsIndex.url({ query: { status: 'in_review' } }),
        },
        {
            label: 'Diterima',
            value: stats.statuses.accepted,
            icon: CircleCheck,
            href: applicationsIndex.url({ query: { status: 'accepted' } }),
        },
        {
            label: 'Tidak Lolos',
            value: stats.statuses.rejected,
            icon: CircleX,
            href: applicationsIndex.url({ query: { status: 'rejected' } }),
        },
    ];

    return (
        <div className="mx-auto grid w-full max-w-7xl gap-6 p-4 sm:p-6">
            <Head title="Ringkasan Dashboard" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Ringkasan Pendaftaran IM Japan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pantau pendaftar masuk, kelola kontak pembayaran, dan
                        perbarui file Syarat &amp; Ketentuan.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={batchesIndex()}>
                            <CalendarDays className="size-4" />
                            Angkatan
                        </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={paymentEdit()}>
                            <CreditCard className="size-4" />
                            Pembayaran
                        </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={termsIndex()}>
                            <FileText className="size-4" />
                            Dokumen &amp; S&amp;K
                        </Link>
                    </Button>
                    <Button size="sm" asChild>
                        <Link href={applicationsIndex()}>
                            Lihat Semua Pendaftar
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>
            </div>

            {(alerts.no_open_batch ||
                alerts.payment_needs_setup ||
                alerts.terms_missing) && (
                <div className="grid gap-3">
                    {alerts.no_open_batch && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                            <div className="flex items-start gap-2.5">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <p className="font-semibold">
                                        Belum ada angkatan pendaftaran yang
                                        dibuka.
                                    </p>
                                    <p className="text-xs opacity-90">
                                        Calon siswa tidak bisa mengisi formulir
                                        selama semua angkatan ditutup. Buka
                                        minimal 1 angkatan di menu Angkatan.
                                    </p>
                                </div>
                            </div>
                            <Button size="sm" variant="outline" asChild>
                                <Link href={batchesIndex()}>Atur Angkatan</Link>
                            </Button>
                        </div>
                    )}
                    {alerts.payment_needs_setup && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                            <div className="flex items-start gap-2.5">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <p className="font-semibold">
                                        Nomor rekening pembayaran belum diisi
                                        lengkap.
                                    </p>
                                    <p className="text-xs opacity-90">
                                        Lengkapi nomor rekening resmi LPK
                                        Saitama agar calon peserta bisa langsung
                                        melakukan transfer dari formulir.
                                    </p>
                                </div>
                            </div>
                            <Button size="sm" variant="outline" asChild>
                                <Link href={paymentEdit()}>
                                    Atur Pembayaran
                                </Link>
                            </Button>
                        </div>
                    )}

                    {alerts.terms_missing && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                            <div className="flex items-start gap-2.5">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                                <div>
                                    <p className="font-semibold">
                                        File PDF Syarat &amp; Ketentuan aktif
                                        belum tersedia.
                                    </p>
                                    <p className="text-xs opacity-90">
                                        Unggah file PDF Syarat &amp; Ketentuan
                                        agar tampil sebagai pratinjau di
                                        formulir pendaftaran.
                                    </p>
                                </div>
                            </div>
                            <Button size="sm" variant="outline" asChild>
                                <Link href={termsIndex()}>
                                    Unggah PDF S&amp;K
                                </Link>
                            </Button>
                        </div>
                    )}
                </div>
            )}

            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {cards.map((card) => (
                    <Link
                        key={card.label}
                        href={card.href}
                        className="group rounded-xl border bg-card p-4 transition hover:border-navy-400 hover:shadow-xs"
                    >
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">
                                {card.label}
                            </span>
                            <card.icon className="size-4" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tabular-nums">
                            {card.value.toLocaleString('id-ID')}
                        </p>
                    </Link>
                ))}
            </section>

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <section className="grid gap-4 rounded-xl border bg-card p-5">
                    <div>
                        <h2 className="font-semibold">
                            Pendaftaran 30 Hari Terakhir
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Jumlah formulir IM Japan masuk per hari.
                        </p>
                    </div>
                    <DailyChart data={daily} />
                </section>

                <div className="grid gap-6">
                    <section className="grid gap-3 rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Jenis Kelamin</h2>
                        <BarList items={gender} />
                    </section>

                    <section className="grid gap-3 rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Provinsi Teratas</h2>
                        {topProvinces.length > 0 ? (
                            <BarList items={topProvinces} />
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Belum ada data wilayah.
                            </p>
                        )}
                    </section>
                </div>
            </div>

            <section className="rounded-xl border bg-card">
                <header className="flex items-center justify-between gap-2 border-b px-5 py-3.5">
                    <h2 className="font-semibold">Pendaftar Terbaru</h2>
                    <Link
                        href={applicationsIndex()}
                        className="text-sm font-medium text-navy-700 hover:underline dark:text-sun-400"
                    >
                        Lihat semua →
                    </Link>
                </header>

                {recent.length === 0 ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">
                        Belum ada pendaftaran yang masuk.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-2.5 font-medium">
                                        No. Daftar
                                    </th>
                                    <th className="px-5 py-2.5 font-medium">
                                        Angkatan
                                    </th>
                                    <th className="px-5 py-2.5 font-medium">
                                        Nama
                                    </th>
                                    <th className="px-5 py-2.5 font-medium">
                                        Asal Daerah
                                    </th>
                                    <th className="px-5 py-2.5 font-medium">
                                        Status
                                    </th>
                                    <th className="px-5 py-2.5 font-medium">
                                        Waktu Daftar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {recent.map((row) => (
                                    <tr
                                        key={row.ulid}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-5 py-3 font-mono text-xs font-semibold">
                                            <Link
                                                href={applicationShow(row.ulid)}
                                                className="hover:underline"
                                            >
                                                {row.reference}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3 text-xs font-medium text-muted-foreground">
                                            {row.batch_name ?? '—'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <Link
                                                href={applicationShow(row.ulid)}
                                                className="font-medium hover:underline"
                                            >
                                                {row.full_name}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {row.phone_formatted} ·{' '}
                                                {row.gender_label}, {row.age} th
                                            </p>
                                        </td>
                                        <td className="px-5 py-3 text-muted-foreground">
                                            {[row.city_name, row.province_name]
                                                .filter(Boolean)
                                                .join(', ') || '—'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusBadge
                                                status={row.status}
                                                label={row.status_label}
                                            />
                                        </td>
                                        <td className="px-5 py-3 text-xs text-muted-foreground">
                                            {formatDateTime(row.submitted_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
