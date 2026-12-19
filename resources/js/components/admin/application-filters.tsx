import { router } from '@inertiajs/react';
import { RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { NativeSelect } from '@/components/form/fields';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as applicationsIndex } from '@/routes/dashboard/applications';
import type { ApplicationFilterState, SelectOption } from '@/types';

type Props = {
    filters: ApplicationFilterState;
    filtered: boolean;
    options: {
        status: SelectOption[];
        gender: SelectOption[];
        batches: SelectOption[];
    };
};

export default function ApplicationFilters({
    filters,
    filtered,
    options,
}: Props) {
    const [search, setSearch] = useState(filters.q);

    const navigate = (next: Partial<ApplicationFilterState>) => {
        const merged = { ...filters, ...next };
        const params: Record<string, string> = {};

        if (merged.q.trim() !== '') {
            params.q = merged.q.trim();
        }

        if (merged.status && merged.status !== 'all') {
            params.status = merged.status;
        }

        if (merged.gender) {
            params.gender = merged.gender;
        }

        if (merged.batch) {
            params.batch = merged.batch;
        }

        if (merged.from) {
            params.from = merged.from;
        }

        if (merged.to) {
            params.to = merged.to;
        }

        router.get(
            applicationsIndex.url({ query: params }),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();
        navigate({ q: search });
    };

    return (
        <div className="grid gap-3 rounded-xl border bg-card p-4">
            <form
                onSubmit={submitSearch}
                className="flex flex-col gap-2 sm:flex-row"
            >
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, no. pendaftaran (IMJ-…), HP, atau email…"
                        className="h-10 pl-9"
                    />
                </div>
                <Button type="submit" className="h-10">
                    Cari
                </Button>
            </form>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                <NativeSelect
                    aria-label="Filter angkatan"
                    className="h-10 text-sm"
                    value={filters.batch}
                    onChange={(e) => navigate({ batch: e.target.value })}
                >
                    <option value="">Semua angkatan</option>
                    {options.batches.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </NativeSelect>

                <NativeSelect
                    aria-label="Filter status"
                    className="h-10 text-sm"
                    value={filters.status}
                    onChange={(e) => navigate({ status: e.target.value })}
                >
                    {options.status.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </NativeSelect>

                <NativeSelect
                    aria-label="Filter jenis kelamin"
                    className="h-10 text-sm"
                    value={filters.gender}
                    onChange={(e) => navigate({ gender: e.target.value })}
                >
                    <option value="">Semua jenis kelamin</option>
                    {options.gender.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </NativeSelect>

                <Input
                    type="date"
                    aria-label="Tanggal daftar dari"
                    className="h-10"
                    value={filters.from}
                    onChange={(e) => navigate({ from: e.target.value })}
                />

                <Input
                    type="date"
                    aria-label="Tanggal daftar sampai"
                    className="h-10"
                    value={filters.to}
                    onChange={(e) => navigate({ to: e.target.value })}
                />
            </div>

            {filtered && (
                <div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setSearch('');
                            router.get(applicationsIndex.url());
                        }}
                    >
                        <RotateCcw className="size-3.5" />
                        Reset filter
                    </Button>
                </div>
            )}
        </div>
    );
}
