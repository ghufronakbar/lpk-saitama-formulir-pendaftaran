import StatusBadge from '@/components/admin/status-badge';
import { formatDateTime } from '@/lib/date';
import type { StatusLogEntry } from '@/types';

export default function StatusHistory({ logs }: { logs: StatusLogEntry[] }) {
    return (
        <section className="grid gap-3 rounded-xl border bg-card p-5">
            <h2 className="font-semibold">Riwayat Status</h2>

            {logs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Belum ada riwayat perubahan status.
                </p>
            ) : (
                <ol className="grid gap-3">
                    {logs.map((entry) => (
                        <li
                            key={entry.id}
                            className="grid gap-1 border-l-2 border-navy-200 pl-3 text-sm dark:border-navy-700"
                        >
                            <div className="flex flex-wrap items-center gap-1.5">
                                {entry.from_status && entry.from_label && (
                                    <>
                                        <StatusBadge
                                            status={entry.from_status}
                                            label={entry.from_label}
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            →
                                        </span>
                                    </>
                                )}
                                <StatusBadge
                                    status={entry.to_status}
                                    label={entry.to_label}
                                />
                            </div>
                            {entry.note && (
                                <p className="text-sm text-foreground">
                                    {entry.note}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {entry.created_at
                                    ? formatDateTime(entry.created_at)
                                    : '—'}
                                {entry.changed_by && ` · ${entry.changed_by}`}
                            </p>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}
