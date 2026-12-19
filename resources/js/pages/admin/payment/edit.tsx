import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    CreditCard,
    Pencil,
    Plus,
    Save,
    Trash2,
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
import { formatRupiah } from '@/lib/currency';
import { normalizePhone } from '@/lib/phone';
import { dashboard } from '@/routes';
import {
    edit as paymentEdit,
    update as paymentUpdate,
} from '@/routes/dashboard/payment';
import {
    destroy as accountDestroy,
    store as accountStore,
    update as accountUpdate,
} from '@/routes/dashboard/payment/accounts';
import type { AdminPaymentAccount, AdminPaymentSetting } from '@/types';

type Props = {
    setting: AdminPaymentSetting;
    accounts: AdminPaymentAccount[];
    has_placeholder_account: boolean;
};

export default function AdminPaymentEdit({
    setting,
    accounts,
    has_placeholder_account,
}: Props) {
    const settingForm = useForm({
        registration_fee: String(setting.registration_fee),
        payment_instructions: setting.payment_instructions,
        whatsapp_number: setting.whatsapp_number,
        whatsapp_name: setting.whatsapp_name,
        whatsapp_message_template: setting.whatsapp_message_template,
    });

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<AdminPaymentAccount | null>(null);

    const accountForm = useForm({
        bank_name: '',
        account_number: '',
        account_holder: 'PT Saitama Juara Mendunia',
        notes: '',
        is_active: true,
        sort_order: '0',
    });

    const submitSettings = (event: React.FormEvent) => {
        event.preventDefault();
        settingForm.put(paymentUpdate.url(), { preserveScroll: true });
    };

    const openAdd = () => {
        setEditing(null);
        accountForm.setData({
            bank_name: '',
            account_number: '',
            account_holder: 'PT Saitama Juara Mendunia',
            notes: '',
            is_active: true,
            sort_order: String(accounts.length + 1),
        });
        accountForm.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (account: AdminPaymentAccount) => {
        setEditing(account);
        accountForm.setData({
            bank_name: account.bank_name,
            account_number: account.account_number,
            account_holder: account.account_holder,
            notes: account.notes ?? '',
            is_active: account.is_active,
            sort_order: String(account.sort_order),
        });
        accountForm.clearErrors();
        setDialogOpen(true);
    };

    const submitAccount = (event: React.FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => setDialogOpen(false),
        };

        if (editing) {
            accountForm.put(accountUpdate.url(editing.id), options);
        } else {
            accountForm.post(accountStore.url(), options);
        }
    };

    const deleteAccount = (account: AdminPaymentAccount) => {
        if (
            !window.confirm(
                `Hapus rekening ${account.bank_name} (${account.account_number})?`,
            )
        ) {
            return;
        }

        router.delete(accountDestroy.url(account.id), { preserveScroll: true });
    };

    return (
        <div className="mx-auto grid w-full max-w-5xl gap-6 p-4 sm:p-6">
            <Head title="Kontak & Rekening Pembayaran" />

            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Kontak &amp; Rekening Pembayaran Dinamis
                </h1>
                <p className="text-sm text-muted-foreground">
                    Semua perubahan di sini langsung tampil di landing page,
                    formulir pendaftaran, dan tombol WhatsApp konfirmasi.
                </p>
            </div>

            {has_placeholder_account && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <p>
                        Salah satu rekening aktif masih memakai teks placeholder
                        (belum berisi nomor rekening). Klik tombol{' '}
                        <strong>Edit</strong> pada daftar rekening di bawah
                        untuk mengisi nomor rekening resmi LPK Saitama.
                    </p>
                </div>
            )}

            {/* Pengaturan Umum: Biaya & Kontak WA */}
            <form
                onSubmit={submitSettings}
                className="grid gap-5 rounded-xl border bg-card p-5 sm:p-6"
            >
                <h2 className="text-lg font-bold">
                    Biaya Pendaftaran &amp; Kontak WhatsApp
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        id="registration_fee"
                        label="Nominal Biaya Pendaftaran (Rp)"
                        error={settingForm.errors.registration_fee}
                        hint={`Tampil sebagai: ${formatRupiah(Number(settingForm.data.registration_fee) || 0)}`}
                    >
                        <Input
                            id="registration_fee"
                            type="number"
                            min={0}
                            step={1000}
                            className="h-11"
                            value={settingForm.data.registration_fee}
                            onChange={(e) =>
                                settingForm.setData(
                                    'registration_fee',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field
                        id="whatsapp_name"
                        label="Nama Kontak Pembayaran"
                        error={settingForm.errors.whatsapp_name}
                    >
                        <Input
                            id="whatsapp_name"
                            className="h-11"
                            value={settingForm.data.whatsapp_name}
                            onChange={(e) =>
                                settingForm.setData(
                                    'whatsapp_name',
                                    e.target.value,
                                )
                            }
                            placeholder="Contoh: Admin Pembayaran LPK Saitama"
                        />
                    </Field>

                    <Field
                        id="whatsapp_number"
                        label="Nomor WhatsApp Pembayaran & Admin"
                        error={settingForm.errors.whatsapp_number}
                        hint="Format Indonesia awalan 08 (dipakai juga di tombol WhatsApp landing page)."
                    >
                        <Input
                            id="whatsapp_number"
                            type="tel"
                            className="h-11"
                            value={settingForm.data.whatsapp_number}
                            onChange={(e) =>
                                settingForm.setData(
                                    'whatsapp_number',
                                    e.target.value,
                                )
                            }
                            onBlur={(e) =>
                                settingForm.setData(
                                    'whatsapp_number',
                                    normalizePhone(e.target.value),
                                )
                            }
                            placeholder="08…"
                        />
                    </Field>

                    <Field
                        id="whatsapp_message_template"
                        label="Pesan Pembuka WhatsApp Konfirmasi"
                        optional
                        error={settingForm.errors.whatsapp_message_template}
                    >
                        <Input
                            id="whatsapp_message_template"
                            className="h-11"
                            value={settingForm.data.whatsapp_message_template}
                            onChange={(e) =>
                                settingForm.setData(
                                    'whatsapp_message_template',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>

                    <Field
                        id="payment_instructions"
                        label="Instruksi Pembayaran di Formulir"
                        optional
                        error={settingForm.errors.payment_instructions}
                        className="sm:col-span-2"
                    >
                        <Textarea
                            id="payment_instructions"
                            rows={4}
                            value={settingForm.data.payment_instructions}
                            onChange={(e) =>
                                settingForm.setData(
                                    'payment_instructions',
                                    e.target.value,
                                )
                            }
                        />
                    </Field>
                </div>

                <div className="flex justify-end">
                    <Button type="submit" disabled={settingForm.processing}>
                        {settingForm.processing ? (
                            <Spinner />
                        ) : (
                            <Save className="size-4" />
                        )}
                        Simpan Pengaturan
                    </Button>
                </div>
            </form>

            {/* Daftar Rekening Bank */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold">
                            Daftar Rekening Pembayaran
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Hanya rekening berstatus <strong>Aktif</strong> yang
                            ditampilkan pada formulir pendaftaran.
                        </p>
                    </div>
                    <Button type="button" onClick={openAdd}>
                        <Plus className="size-4" />
                        Tambah Rekening
                    </Button>
                </div>

                {accounts.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                        Belum ada rekening pembayaran. Klik “Tambah Rekening”
                        untuk menambahkan.
                    </p>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                        {accounts.map((account) => (
                            <div
                                key={account.id}
                                className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 font-bold">
                                            <CreditCard className="size-4 text-royal-600 dark:text-sun-400" />
                                            {account.bank_name}
                                        </span>
                                        <span
                                            className={
                                                account.is_active
                                                    ? 'rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-950 dark:text-green-300'
                                                    : 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
                                            }
                                        >
                                            {account.is_active
                                                ? 'Aktif'
                                                : 'Nonaktif'}
                                        </span>
                                    </div>
                                    <p className="mt-2 font-mono text-lg font-bold">
                                        {account.account_number}
                                    </p>
                                    <p className="text-sm text-foreground">
                                        a.n. {account.account_holder}
                                    </p>
                                    {account.notes && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {account.notes}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-2 border-t pt-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openEdit(account)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Edit
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => deleteAccount(account)}
                                    >
                                        <Trash2 className="size-3.5" />
                                        Hapus
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <form onSubmit={submitAccount} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editing
                                    ? 'Edit Rekening Pembayaran'
                                    : 'Tambah Rekening Pembayaran'}
                            </DialogTitle>
                            <DialogDescription>
                                Pastikan nama bank, nomor rekening, dan nama
                                pemilik sudah benar.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-3">
                            <Field
                                id="bank_name"
                                label="Nama Bank / E-Wallet"
                                error={accountForm.errors.bank_name}
                            >
                                <Input
                                    id="bank_name"
                                    value={accountForm.data.bank_name}
                                    onChange={(e) =>
                                        accountForm.setData(
                                            'bank_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Bank BRI"
                                />
                            </Field>

                            <Field
                                id="account_number"
                                label="Nomor Rekening"
                                error={accountForm.errors.account_number}
                            >
                                <Input
                                    id="account_number"
                                    value={accountForm.data.account_number}
                                    onChange={(e) =>
                                        accountForm.setData(
                                            'account_number',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: 0048-01-001234-30-5"
                                />
                            </Field>

                            <Field
                                id="account_holder"
                                label="Atas Nama"
                                error={accountForm.errors.account_holder}
                            >
                                <Input
                                    id="account_holder"
                                    value={accountForm.data.account_holder}
                                    onChange={(e) =>
                                        accountForm.setData(
                                            'account_holder',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <div className="grid grid-cols-[1fr_6rem] gap-3">
                                <Field
                                    id="account_notes"
                                    label="Catatan"
                                    optional
                                    error={accountForm.errors.notes}
                                >
                                    <Input
                                        id="account_notes"
                                        value={accountForm.data.notes}
                                        onChange={(e) =>
                                            accountForm.setData(
                                                'notes',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Opsional"
                                    />
                                </Field>

                                <Field
                                    id="sort_order"
                                    label="Urutan"
                                    error={accountForm.errors.sort_order}
                                >
                                    <Input
                                        id="sort_order"
                                        type="number"
                                        min={0}
                                        value={accountForm.data.sort_order}
                                        onChange={(e) =>
                                            accountForm.setData(
                                                'sort_order',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <label className="flex items-center gap-2 pt-1">
                                <Checkbox
                                    checked={accountForm.data.is_active}
                                    onCheckedChange={(checked) =>
                                        accountForm.setData(
                                            'is_active',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label className="cursor-pointer">
                                    Tampilkan rekening ini di formulir
                                    pendaftaran
                                </Label>
                            </label>
                            <InputError
                                message={accountForm.errors.is_active}
                            />
                        </div>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                disabled={accountForm.processing}
                            >
                                {accountForm.processing && <Spinner />}
                                Simpan Rekening
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

AdminPaymentEdit.layout = {
    breadcrumbs: [
        { title: 'Ringkasan', href: dashboard() },
        { title: 'Pembayaran', href: paymentEdit() },
    ],
};
