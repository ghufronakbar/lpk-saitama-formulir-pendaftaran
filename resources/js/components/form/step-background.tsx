import { Plus, Trash2 } from 'lucide-react';
import { describedBy, Field, Textarea } from '@/components/form/fields';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { normalizePhone } from '@/lib/phone';
import type {
    EducationEntry,
    EmergencyContactEntry,
    RegistrationFormData,
    WorkExperienceEntry,
} from '@/types';

type Props = {
    data: RegistrationFormData;
    errors: Record<string, string>;
    onChange: <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => void;
};

export default function StepBackground({ data, errors, onChange }: Props) {
    const updateEducation = (
        index: number,
        field: keyof EducationEntry,
        value: string,
    ) => {
        const next = data.educations.map((row, idx) =>
            idx === index ? { ...row, [field]: value } : row,
        );
        onChange('educations', next);
    };

    const addEducation = () => {
        if (data.educations.length >= 10) {
            return;
        }

        onChange('educations', [
            ...data.educations,
            { start_period: '', end_period: '', school_name: '' },
        ]);
    };

    const removeEducation = (index: number) => {
        if (data.educations.length <= 1) {
            return;
        }

        onChange(
            'educations',
            data.educations.filter((_, idx) => idx !== index),
        );
    };

    const updateWork = (
        index: number,
        field: keyof WorkExperienceEntry,
        value: string,
    ) => {
        const next = data.work_experiences.map((row, idx) =>
            idx === index ? { ...row, [field]: value } : row,
        );
        onChange('work_experiences', next);
    };

    const addWork = () => {
        if (data.work_experiences.length >= 10) {
            return;
        }

        onChange('work_experiences', [
            ...data.work_experiences,
            { start_period: '', end_period: '', detail: '' },
        ]);
    };

    const removeWork = (index: number) => {
        onChange(
            'work_experiences',
            data.work_experiences.filter((_, idx) => idx !== index),
        );
    };

    const updateEmergency = (
        index: number,
        field: keyof EmergencyContactEntry,
        value: string,
    ) => {
        const next = data.emergency_contacts.map((row, idx) =>
            idx === index ? { ...row, [field]: value } : row,
        );
        onChange('emergency_contacts', next);
    };

    const addEmergency = () => {
        if (data.emergency_contacts.length >= 5) {
            return;
        }

        onChange('emergency_contacts', [
            ...data.emergency_contacts,
            { name: '', relation: '', age: '', phone: '' },
        ]);
    };

    const removeEmergency = (index: number) => {
        if (data.emergency_contacts.length <= 1) {
            return;
        }

        onChange(
            'emergency_contacts',
            data.emergency_contacts.filter((_, idx) => idx !== index),
        );
    };

    return (
        <div className="grid gap-6">
            {/* Riwayat Pendidikan */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                            Riwayat Pendidikan
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Tuliskan riwayat sekolahmu (minimal pendidikan
                            terakhir SMA/SMK/MA/Paket C; boleh diisi dari SD/SMP
                            juga).
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addEducation}
                        disabled={data.educations.length >= 10}
                    >
                        <Plus className="size-4" />
                        Tambah Baris
                    </Button>
                </div>
                <InputError message={errors.educations} />

                <div className="grid gap-4">
                    {data.educations.map((row, index) => (
                        <div
                            key={index}
                            className="grid gap-3 rounded-lg border bg-muted/20 p-4 sm:grid-cols-[8.5rem_8.5rem_1fr_auto] sm:items-start"
                        >
                            <Field
                                id={`edu-start-${index}`}
                                label="Bulan/Thn Masuk"
                                error={
                                    errors[`educations.${index}.start_period`]
                                }
                            >
                                <Input
                                    id={`edu-start-${index}`}
                                    className="h-11 bg-background"
                                    value={row.start_period}
                                    onChange={(e) =>
                                        updateEducation(
                                            index,
                                            'start_period',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="07/2019"
                                />
                            </Field>

                            <Field
                                id={`edu-end-${index}`}
                                label="Bulan/Thn Lulus"
                                error={errors[`educations.${index}.end_period`]}
                            >
                                <Input
                                    id={`edu-end-${index}`}
                                    className="h-11 bg-background"
                                    value={row.end_period}
                                    onChange={(e) =>
                                        updateEducation(
                                            index,
                                            'end_period',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="05/2022"
                                />
                            </Field>

                            <Field
                                id={`edu-school-${index}`}
                                label="Nama Sekolah / Universitas & Jurusan"
                                error={
                                    errors[`educations.${index}.school_name`]
                                }
                            >
                                <Input
                                    id={`edu-school-${index}`}
                                    className="h-11 bg-background"
                                    value={row.school_name}
                                    onChange={(e) =>
                                        updateEducation(
                                            index,
                                            'school_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: SMKN 1 Magelang - Teknik Mesin"
                                />
                            </Field>

                            {data.educations.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="mt-0 text-destructive hover:text-destructive sm:mt-6"
                                    aria-label="Hapus baris pendidikan"
                                    onClick={() => removeEducation(index)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Minat & Bakat */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        Minat, Bakat &amp; Motivasi
                    </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="hobbies" label="Hobi" error={errors.hobbies}>
                        <Input
                            id="hobbies"
                            className="h-11"
                            value={data.hobbies}
                            onChange={(e) =>
                                onChange('hobbies', e.target.value)
                            }
                            placeholder="Contoh: Olahraga, sepak bola, membaca"
                            {...describedBy('hobbies', errors.hobbies)}
                        />
                    </Field>

                    <Field
                        id="japan_visit_history"
                        label="Pernah Masuk / Tinggal di Jepang / Jenis Visa"
                        optional
                        error={errors.japan_visit_history}
                        hint="Kosongkan jika belum pernah ke Jepang."
                    >
                        <Input
                            id="japan_visit_history"
                            className="h-11"
                            value={data.japan_visit_history}
                            onChange={(e) =>
                                onChange('japan_visit_history', e.target.value)
                            }
                            placeholder="Belum pernah (kosongkan) atau sebutkan tahun & visa"
                            {...describedBy(
                                'japan_visit_history',
                                errors.japan_visit_history,
                                true,
                            )}
                        />
                    </Field>

                    <Field
                        id="motivation"
                        label="Alasan / Motivasi Ikut Program IM Japan"
                        error={errors.motivation}
                        className="sm:col-span-2"
                    >
                        <Textarea
                            id="motivation"
                            rows={4}
                            value={data.motivation}
                            onChange={(e) =>
                                onChange('motivation', e.target.value)
                            }
                            placeholder="Ceritakan tujuan dan motivasimu mengikuti pelatihan & magang ke Jepang melalui program IM Japan…"
                            {...describedBy('motivation', errors.motivation)}
                        />
                    </Field>
                </div>
            </section>

            {/* Pengalaman Kerja (opsional) */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                            Pengalaman Kerja{' '}
                            <span className="text-sm font-normal text-muted-foreground">
                                (opsional)
                            </span>
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Jika sudah pernah bekerja, sebutkan nama perusahaan
                            dan jabatan. Boleh dikosongkan bila belum pernah.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addWork}
                        disabled={data.work_experiences.length >= 10}
                    >
                        <Plus className="size-4" />
                        Tambah Pengalaman
                    </Button>
                </div>

                {data.work_experiences.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                        Belum ada pengalaman kerja yang ditambahkan. Klik
                        “Tambah Pengalaman” bila pernah bekerja.
                    </p>
                ) : (
                    <div className="grid gap-4">
                        {data.work_experiences.map((row, index) => (
                            <div
                                key={index}
                                className="grid gap-3 rounded-lg border bg-muted/20 p-4 sm:grid-cols-[8.5rem_8.5rem_1fr_auto] sm:items-start"
                            >
                                <Field
                                    id={`work-start-${index}`}
                                    label="Bulan/Thn Masuk"
                                    error={
                                        errors[
                                            `work_experiences.${index}.start_period`
                                        ]
                                    }
                                >
                                    <Input
                                        id={`work-start-${index}`}
                                        className="h-11 bg-background"
                                        value={row.start_period}
                                        onChange={(e) =>
                                            updateWork(
                                                index,
                                                'start_period',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="08/2022"
                                    />
                                </Field>

                                <Field
                                    id={`work-end-${index}`}
                                    label="Bulan/Thn Keluar"
                                    error={
                                        errors[
                                            `work_experiences.${index}.end_period`
                                        ]
                                    }
                                >
                                    <Input
                                        id={`work-end-${index}`}
                                        className="h-11 bg-background"
                                        value={row.end_period}
                                        onChange={(e) =>
                                            updateWork(
                                                index,
                                                'end_period',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="10/2025"
                                    />
                                </Field>

                                <Field
                                    id={`work-detail-${index}`}
                                    label="Nama Perusahaan & Jabatan"
                                    error={
                                        errors[
                                            `work_experiences.${index}.detail`
                                        ]
                                    }
                                >
                                    <Input
                                        id={`work-detail-${index}`}
                                        className="h-11 bg-background"
                                        value={row.detail}
                                        onChange={(e) =>
                                            updateWork(
                                                index,
                                                'detail',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: PT ABC Manufaktur - Operator Produksi"
                                    />
                                </Field>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive sm:mt-6"
                                    aria-label="Hapus pengalaman kerja"
                                    onClick={() => removeWork(index)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Kontak Darurat Selain Orang Tua/Wali */}
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                            Keluarga / Kerabat Kontak Darurat
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Pihak yang dapat dihubungi saat keadaan darurat{' '}
                            <strong>selain orang tua / wali</strong> (mis.
                            kakak, adik, paman, bibi).
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addEmergency}
                        disabled={data.emergency_contacts.length >= 5}
                    >
                        <Plus className="size-4" />
                        Tambah Kontak
                    </Button>
                </div>
                <InputError message={errors.emergency_contacts} />

                <div className="grid gap-4">
                    {data.emergency_contacts.map((row, index) => (
                        <div
                            key={index}
                            className="grid gap-3 rounded-lg border bg-muted/20 p-4 sm:grid-cols-[1fr_10rem_5.5rem_11rem_auto] sm:items-start"
                        >
                            <Field
                                id={`em-name-${index}`}
                                label="Nama"
                                error={
                                    errors[`emergency_contacts.${index}.name`]
                                }
                            >
                                <Input
                                    id={`em-name-${index}`}
                                    className="h-11 bg-background"
                                    value={row.name}
                                    onChange={(e) =>
                                        updateEmergency(
                                            index,
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Nama kerabat"
                                />
                            </Field>

                            <Field
                                id={`em-relation-${index}`}
                                label="Hubungan"
                                error={
                                    errors[
                                        `emergency_contacts.${index}.relation`
                                    ]
                                }
                            >
                                <Input
                                    id={`em-relation-${index}`}
                                    className="h-11 bg-background"
                                    value={row.relation}
                                    onChange={(e) =>
                                        updateEmergency(
                                            index,
                                            'relation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Kakak / Paman"
                                />
                            </Field>

                            <Field
                                id={`em-age-${index}`}
                                label="Usia"
                                error={
                                    errors[`emergency_contacts.${index}.age`]
                                }
                            >
                                <Input
                                    id={`em-age-${index}`}
                                    type="number"
                                    inputMode="numeric"
                                    min={12}
                                    max={100}
                                    className="h-11 bg-background"
                                    value={row.age}
                                    onChange={(e) =>
                                        updateEmergency(
                                            index,
                                            'age',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="30"
                                />
                            </Field>

                            <Field
                                id={`em-phone-${index}`}
                                label="No. HP / WA"
                                error={
                                    errors[`emergency_contacts.${index}.phone`]
                                }
                            >
                                <Input
                                    id={`em-phone-${index}`}
                                    type="tel"
                                    inputMode="tel"
                                    className="h-11 bg-background"
                                    value={row.phone}
                                    onChange={(e) =>
                                        updateEmergency(
                                            index,
                                            'phone',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={(e) =>
                                        updateEmergency(
                                            index,
                                            'phone',
                                            normalizePhone(e.target.value),
                                        )
                                    }
                                    placeholder="08…"
                                />
                            </Field>

                            {data.emergency_contacts.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive sm:mt-6"
                                    aria-label="Hapus kontak darurat"
                                    onClick={() => removeEmergency(index)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
