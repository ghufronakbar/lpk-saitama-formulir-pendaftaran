import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, FileSpreadsheet } from 'lucide-react';
import ApplicationFilters from '@/components/admin/application-filters';
import Pagination from '@/components/admin/pagination';
import StatusBadge from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/date';
import { dashboard } from '@/routes';
import {
    exportMethod,
    index as applicationsIndex,
    show as applicationShow,
} from '@/routes/dashboard/applications';
import type {
    AdminApplicationRow,
    ApplicationFilterState,
    Paginated,
    SelectOption,
} from '@/types';

type Props = {
    applications: Paginated<AdminApplicationRow>;
    filters: ApplicationFilterState;
    filtered: boolean;
    options: {
        status: SelectOption[];
        gender: SelectOption[];
        batches: SelectOption[];
    };
};

export default function AdminApplicationsIndex({
    applications,
    filters,
    filtered,
    options,
}: Props) {
    const query: Record<string, string> = {};

    if (filters.q) query.q = filters.q;
    if (filters.status && filters.status !== 'all')
        query.status = filters.status;
    if (filters.gender) query.gender = filters.gender;
    if (filters.batch) query.batch = filters.batch;
    if (filters.from) query.from = filters.from;
    if (filters.to) query.to = filters.to;

    const exportHref = exportMethod.url({ query });

    return (
        <div className="mx-auto grid w-full max-w-7xl gap-6 p-4 sm:p-6">
            <Head title="Daftar Pendaftar" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Daftar Pendaftar IM Japan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {applications.total.toLocaleString('id-ID')} pendaftar
                        {filtered ? ' sesuai filter aktif' : ' tercatat'}.
                    </p>
                </div>

                <Button
                    variant="outline"
                    asChild
                    disabled={applications.total === 0}
                >
                    <a href={exportHref}>
                        <FileSpreadsheet className="size-4 text-green-700 dark:text-green-400" />
                        Export Excel (.xlsx)
                    </a>
                </Button>
            </div>

            <ApplicationFilters
                filters={filters}
                filtered={filtered}
                options={options}
            />

            <section className="overflow-hidden rounded-xl border bg-card">
                {applications.data.length === 0 ? (
                    <div className="p-10 text-center text-sm text-muted-foreground">
                        {filtered
                            ? 'Tidak ada pendaftar yang cocok dengan filter.'
                            : 'Belum ada pendaftaran yang masuk.'}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        No. Daftar
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Angkatan
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Calon Siswa
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Asal Daerah
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Catatan Medis
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Tanggal Daftar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {applications.data.map((row) => (
                                    <tr
                                        key={row.ulid}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                                            <Link
                                                href={applicationShow(row.ulid)}
                                                className="text-navy-700 hover:underline dark:text-sun-400"
                                            >
                                                {row.reference}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 text-xs font-medium text-muted-foreground">
                                            {row.batch_name ?? '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Link
                                                href={applicationShow(row.ulid)}
                                                className="font-semibold hover:underline"
                                            >
                                                {row.full_name}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {row.phone_formatted} ·{' '}
                                                {row.gender_label} ({row.age}{' '}
                                                th)
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {[row.city_name, row.province_name]
                                                .filter(Boolean)
                                                .join(', ') || '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {row.health_flags_count > 0 ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                                                    <AlertTriangle className="size-3" />
                                                    {row.health_flags_count}{' '}
                                                    catatan
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    Bersih
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={row.status}
                                                label={row.status_label}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {formatDateTime(row.submitted_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <Pagination page={applications} noun="pendaftar" />
        </div>
    );
}

AdminApplicationsIndex.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Pendaftar', href: applicationsIndex() },
    ],
};
