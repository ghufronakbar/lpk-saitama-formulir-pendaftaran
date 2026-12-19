import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Lock,
    Pencil,
    Plus,
    Trash2,
    UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import { Field, Textarea } from '@/components/form/fields';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { dashboard } from '@/routes';
import { index as applicationsIndex } from '@/routes/dashboard/applications';
import {
    destroy as batchDestroy,
    index as batchesIndex,
    store as batchStore,
    toggle as batchToggle,
    update as batchUpdate,
} from '@/routes/dashboard/batches';
import type { AdminBatch } from '@/types';

type Props = {
    batches: AdminBatch[];
};

export default function AdminBatchesIndex({ batches }: Props) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<AdminBatch | null>(null);

    const form = useForm({
        name: '',
        period_label: '',
        description: '',
        is_open: true,
        sort_order: '0',
    });

    const openCount = batches.filter((b) => b.is_open).length;

    const openAdd = () => {
        setEditing(null);
        form.setData({
            name: '',
            period_label: '',
            description: '',
            is_open: true,
            sort_order: String(batches.length + 1),
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (batch: AdminBatch) => {
        setEditing(batch);
        form.setData({
            name: batch.name,
            period_label: batch.period_label ?? '',
            description: batch.description ?? '',
            is_open: batch.is_open,
            sort_order: String(batch.sort_order),
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => setDialogOpen(false),
        };

        if (editing) {
            form.put(batchUpdate.url(editing.id), options);
        } else {
            form.post(batchStore.url(), options);
        }
    };

    const handleToggle = (batch: AdminBatch) => {
        router.patch(batchToggle.url(batch.id), {}, { preserveScroll: true });
    };

    const handleDelete = (batch: AdminBatch) => {
        if (!window.confirm(`Hapus angkatan "${batch.name}"?`)) {
            return;
        }

        router.delete(batchDestroy.url(batch.id), { preserveScroll: true });
    };

    return (
        <div className="mx-auto grid w-full max-w-5xl gap-6 p-4 sm:p-6">
            <Head title="Kelola Angkatan Pendaftaran" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Angkatan Pendaftaran
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Atur angkatan yang sedang dibuka untuk formulir
                        pendaftaran peserta.
                    </p>
                </div>
                <Button type="button" onClick={openAdd}>
                    <Plus className="size-4" />
                    Tambah Angkatan
                </Button>
            </div>

            <div className="rounded-xl border bg-navy-50/60 p-4 text-sm text-navy-900 dark:bg-navy-900/40 dark:text-navy-100">
                <p className="font-semibold">
                    Status saat ini:{' '}
                    {openCount === 0
                        ? 'Semua angkatan ditutup (formulir menampilkan info pendaftaran sedang tutup).'
                        : openCount === 1
                          ? '1 angkatan dibuka (otomatis terpilih di formulir pendaftaran).'
                          : `${openCount} angkatan dibuka (calon siswa memilih angkatan tujuan di Langkah 1 formulir).`}
                </p>
            </div>

            {batches.length === 0 ? (
                <div className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground">
                    Belum ada angkatan. Klik “Tambah Angkatan” untuk membuka
                    pendaftaran.
                </div>
            ) : (
                <div className="grid gap-3">
                    {batches.map((batch) => (
                        <div
                            key={batch.id}
                            className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center"
                        >
                            <div className="grid gap-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CalendarDays className="size-4 text-royal-600 dark:text-sun-400" />
                                    <h2 className="text-base font-bold">
                                        {batch.name}
                                    </h2>
                                    {batch.period_label && (
                                        <span className="text-sm font-medium text-muted-foreground">
                                            · {batch.period_label}
                                        </span>
                                    )}
                                    {batch.is_open ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                                            <CheckCircle2 className="size-3" />
                                            Dibuka
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                                            <Lock className="size-3" />
                                            Ditutup
                                        </span>
                                    )}
                                </div>

                                {batch.description && (
                                    <p className="text-sm text-muted-foreground">
                                        {batch.description}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-muted-foreground">
                                    <Link
                                        href={applicationsIndex.url({
                                            query: { batch: String(batch.id) },
                                        })}
                                        className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:underline dark:text-sun-400"
                                    >
                                        <UsersRound className="size-3.5" />
                                        {batch.applications_count.toLocaleString(
                                            'id-ID',
                                        )}{' '}
                                        pendaftar
                                    </Link>
                                    {' · '}Urutan tampil: {batch.sort_order}
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    variant={
                                        batch.is_open ? 'outline' : 'default'
                                    }
                                    size="sm"
                                    onClick={() => handleToggle(batch)}
                                >
                                    {batch.is_open
                                        ? 'Tutup Pendaftaran'
                                        : 'Buka Pendaftaran'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEdit(batch)}
                                >
                                    <Pencil className="size-3.5" />
                                    Edit
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={batch.applications_count > 0}
                                    title={
                                        batch.applications_count > 0
                                            ? 'Tidak bisa dihapus karena sudah memiliki pendaftar'
                                            : 'Hapus angkatan'
                                    }
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => handleDelete(batch)}
                                >
                                    <Trash2 className="size-3.5" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <form onSubmit={submit} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editing
                                    ? 'Edit Angkatan'
                                    : 'Tambah Angkatan Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                Nama angkatan akan tampil di landing page,
                                formulir pendaftaran, detail pendaftar, dan
                                export Excel.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-3">
                            <Field
                                id="batch_name"
                                label="Nama Angkatan"
                                error={form.errors.name}
                            >
                                <Input
                                    id="batch_name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Angkatan 45"
                                />
                            </Field>

                            <div className="grid grid-cols-[1fr_6rem] gap-3">
                                <Field
                                    id="period_label"
                                    label="Periode / Jadwal Masuk"
                                    optional
                                    error={form.errors.period_label}
                                >
                                    <Input
                                        id="period_label"
                                        value={form.data.period_label}
                                        onChange={(e) =>
                                            form.setData(
                                                'period_label',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Masuk Februari 2027"
                                    />
                                </Field>

                                <Field
                                    id="sort_order"
                                    label="Urutan"
                                    error={form.errors.sort_order}
                                >
                                    <Input
                                        id="sort_order"
                                        type="number"
                                        min={0}
                                        value={form.data.sort_order}
                                        onChange={(e) =>
                                            form.setData(
                                                'sort_order',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <Field
                                id="batch_description"
                                label="Keterangan Singkat"
                                optional
                                error={form.errors.description}
                            >
                                <Textarea
                                    id="batch_description"
                                    rows={2}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Opsional, mis. kuota terbatas atau tanggal penutupan."
                                />
                            </Field>

                            <label className="flex items-center gap-2 pt-1">
                                <Checkbox
                                    checked={form.data.is_open}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'is_open',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label className="cursor-pointer">
                                    Buka pendaftaran untuk angkatan ini
                                </Label>
                            </label>
                            <InputError message={form.errors.is_open} />
                        </div>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                Simpan Angkatan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

AdminBatchesIndex.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Angkatan', href: batchesIndex() },
    ],
};
