import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import StatusBadge from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { destroy } from '@/routes/dashboard/applications';
import type { AdminApplicationDetail } from '@/types';

const CONFIRM_WORD = 'HAPUS';

type Props = {
    application: AdminApplicationDetail;
    documentCount: number;
};

export default function DeleteApplicantPanel({
    application,
    documentCount,
}: Props) {
    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState('');
    const [processing, setProcessing] = useState(false);

    const confirmed = typed.trim().toUpperCase() === CONFIRM_WORD;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!confirmed || processing) {
            return;
        }

        router.delete(destroy.url(application.ulid), {
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <section className="grid gap-3 rounded-xl border border-destructive/40 bg-card p-5">
            <h2 className="font-semibold">Hapus Pendaftar</h2>
            <p className="text-sm text-muted-foreground">
                Menghapus permanen data formulir, riwayat status, pas foto, dan
                bukti transfer pendaftar ini. Tidak bisa dibatalkan.
            </p>
            <Button
                variant="outline"
                className="text-destructive hover:text-destructive dark:text-red-400 dark:hover:text-red-400"
                onClick={() => {
                    setTyped('');
                    setOpen(true);
                }}
            >
                <Trash2 className="size-4" />
                Hapus data pendaftar ini
            </Button>

            <Dialog
                open={open}
                onOpenChange={(next) => !processing && setOpen(next)}
            >
                <DialogContent>
                    <form onSubmit={submit} className="grid gap-4" noValidate>
                        <DialogHeader>
                            <DialogTitle className="break-words">
                                Hapus {application.full_name}?
                            </DialogTitle>
                            <DialogDescription>
                                Data dihapus permanen dan tidak bisa
                                dikembalikan.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-2 rounded-md bg-muted px-3 py-2.5 text-sm">
                            <p className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-semibold">
                                    {application.reference}
                                </span>
                                <StatusBadge
                                    status={application.status}
                                    label={application.status_label}
                                />
                            </p>
                            <ul className="list-disc pl-4 text-muted-foreground">
                                <li>
                                    Seluruh isian formulir dan riwayat status
                                </li>
                                {documentCount > 0 && (
                                    <li>
                                        {documentCount} file berkas (Pas Foto /
                                        Bukti Transfer)
                                    </li>
                                )}
                            </ul>
                        </div>

                        <label className="grid gap-1.5 text-sm">
                            <span>
                                Ketik{' '}
                                <strong className="font-semibold">
                                    {CONFIRM_WORD}
                                </strong>{' '}
                                untuk melanjutkan
                            </span>
                            <Input
                                value={typed}
                                onChange={(e) => setTyped(e.target.value)}
                                autoComplete="off"
                                autoCapitalize="characters"
                                spellCheck={false}
                            />
                        </label>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={processing}
                                >
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={!confirmed || processing}
                            >
                                {processing && <Spinner />}
                                Hapus permanen
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}
