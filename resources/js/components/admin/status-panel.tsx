import { useForm } from '@inertiajs/react';
import { Textarea } from '@/components/form/fields';
import InputError from '@/components/input-error';
import StatusBadge from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { status as statusRoute } from '@/routes/dashboard/applications';
import type {
    AdminApplicationDetail,
    ApplicationStatus,
    StatusTransition,
} from '@/types';

type Props = {
    application: AdminApplicationDetail;
    transitions: StatusTransition[];
};

export default function StatusPanel({ application, transitions }: Props) {
    const form = useForm<{ status: ApplicationStatus | ''; note: string }>({
        status: transitions[0]?.value ?? '',
        note: '',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.patch(statusRoute.url(application.ulid), {
            preserveScroll: true,
            onSuccess: () => form.reset('note'),
        });
    };

    return (
        <section className="grid gap-4 rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">Status Verifikasi</h2>
                <StatusBadge
                    status={application.status}
                    label={application.status_label}
                />
            </div>

            {transitions.length > 0 && (
                <form onSubmit={submit} className="grid gap-3">
                    <div className="grid gap-2">
                        <Label htmlFor="next-status">Ubah status menjadi</Label>
                        <select
                            id="next-status"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as ApplicationStatus,
                                )
                            }
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            {transitions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.status} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="status-note">
                            Catatan internal{' '}
                            <span className="font-normal text-muted-foreground">
                                (opsional)
                            </span>
                        </Label>
                        <Textarea
                            id="status-note"
                            rows={3}
                            value={form.data.note}
                            onChange={(e) =>
                                form.setData('note', e.target.value)
                            }
                            placeholder="Contoh: Bukti transfer Rp 250.000 sudah cocok mutasi BRI."
                        />
                        <InputError message={form.errors.note} />
                    </div>

                    <Button
                        type="submit"
                        disabled={form.processing || !form.data.status}
                    >
                        {form.processing && <Spinner />}
                        Simpan Status
                    </Button>
                </form>
            )}
        </section>
    );
}
