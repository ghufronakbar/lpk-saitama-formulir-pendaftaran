import { AlertTriangle, CheckCircle2, FileText, Pencil } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ageFrom, formatDate } from '@/lib/date';
import { formatSize } from '@/lib/documents';
import type { RegionNames } from '@/lib/registration-form';
import { readHealthNote } from '@/lib/registration-form';
import type {
    DocumentKey,
    DocumentTypeMeta,
    HealthQuestionConfig,
    PublicBatch,
    RegistrationFiles,
    RegistrationFormData,
    SelectOption,
    SingleDocumentKey,
} from '@/types';

type Props = {
    batches: PublicBatch[];
    data: RegistrationFormData;
    errors: Record<string, string>;
    regionNames: RegionNames;
    files: RegistrationFiles;
    documentTypes: Record<DocumentKey, DocumentTypeMeta>;
    options: {
        gender: SelectOption[];
        religion: SelectOption[];
        vision_status: SelectOption[];
        dominant_hand: SelectOption[];
    };
    healthQuestions: HealthQuestionConfig[];
    onChange: <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => void;
    onJumpStep: (step: number) => void;
};

const labelOf = (list: SelectOption[], value: string) =>
    list.find((item) => item.value === value)?.label ?? value;

const SINGLE_KEYS: SingleDocumentKey[] = [
    'photo',
    'ktp',
    'kk',
    'akta',
    'parent_ktp',
    'payment_proof',
];

export default function StepReview({
    batches,
    data,
    errors,
    regionNames,
    files,
    documentTypes,
    options,
    healthQuestions,
    onChange,
    onJumpStep,
}: Props) {
    const selectedBatch = batches.find(
        (batch) => String(batch.id) === data.batch_id,
    );
    const yesHealth = healthQuestions.filter(
        (q) => data[q.flag as keyof RegistrationFormData] === true,
    );

    const age = ageFrom(data.birth_date);
    const regionLine = [
        regionNames.village,
        regionNames.district,
        regionNames.city,
        regionNames.province,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <div className="grid gap-6">
            <div className="rounded-xl border border-navy-200 bg-navy-50/70 p-4 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-900/50 dark:text-navy-100">
                Periksa kembali seluruh data sebelum mengirim. Klik tombol{' '}
                <strong>Ubah</strong> di bagian mana pun jika ada yang perlu
                diperbaiki.
            </div>

            {/* Ringkasan Langkah 1 */}
            <SummaryCard
                title="1. Angkatan, Data Pribadi & Orang Tua"
                onEdit={() => onJumpStep(1)}
            >
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <Pair
                        label="Angkatan Pendaftaran"
                        value={selectedBatch?.full_label ?? '—'}
                        wide
                    />
                    <Pair label="Nama Lengkap" value={data.full_name} />
                    <Pair label="No. HP / WA" value={data.phone} />
                    <Pair label="Email Aktif" value={data.email} />
                    <Pair
                        label="Tempat, Tanggal Lahir"
                        value={`${data.birth_place}, ${formatDate(data.birth_date)}${age !== null ? ` (${age} th)` : ''}`}
                    />
                    <Pair
                        label="Jenis Kelamin"
                        value={labelOf(options.gender, data.gender)}
                    />
                    <Pair
                        label="Menikah"
                        value={data.is_married ? 'Ya' : 'Tidak'}
                    />
                    <Pair
                        label="Agama"
                        value={labelOf(options.religion, data.religion)}
                    />
                    <Pair
                        label="Golongan Darah"
                        value={data.blood_type || '—'}
                    />
                    <Pair
                        label="Media Sosial"
                        value={data.social_media || '—'}
                    />
                    <Pair
                        label="Alamat"
                        value={[data.address, regionLine]
                            .filter(Boolean)
                            .join(' · ')}
                        wide
                    />
                    <Pair
                        label="Nama Orang Tua / Wali"
                        value={data.parent_name}
                    />
                    <Pair
                        label="No. Telp Orang Tua / Wali"
                        value={data.parent_phone}
                    />
                    <Pair
                        label="Pekerjaan Orang Tua / Wali"
                        value={data.parent_occupation}
                    />
                </dl>
            </SummaryCard>

            {/* Ringkasan Langkah 2 */}
            <SummaryCard
                title="2. Fisik & Riwayat Kesehatan"
                onEdit={() => onJumpStep(2)}
            >
                <dl className="grid gap-3 text-sm sm:grid-cols-3">
                    <Pair label="Tinggi Badan" value={`${data.height_cm} cm`} />
                    <Pair label="Berat Badan" value={`${data.weight_kg} kg`} />
                    <Pair
                        label="Lingkar Pinggang"
                        value={`${data.waist_cm} cm`}
                    />
                    <Pair
                        label="Penglihatan"
                        value={labelOf(
                            options.vision_status,
                            data.vision_status,
                        )}
                    />
                    <Pair
                        label="Tangan Dominan"
                        value={labelOf(
                            options.dominant_hand,
                            data.dominant_hand,
                        )}
                    />
                    <Pair
                        label="Alkohol / Merokok"
                        value={`${data.drinks_alcohol ? 'Ya' : 'Tidak'} / ${data.smokes ? 'Ya' : 'Tidak'}`}
                    />
                </dl>

                <div className="mt-4 border-t pt-4 text-sm">
                    {yesHealth.length === 0 ? (
                        <p className="inline-flex items-center gap-2 font-medium text-green-700 dark:text-green-400">
                            <CheckCircle2 className="size-4" />
                            Semua 17 pertanyaan riwayat kesehatan dijawab Tidak.
                        </p>
                    ) : (
                        <div className="grid gap-2">
                            <p className="inline-flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
                                <AlertTriangle className="size-4" />
                                {yesHealth.length} catatan kesehatan dijawab Ya:
                            </p>
                            <ul className="grid list-disc gap-1.5 pl-6 text-muted-foreground">
                                {yesHealth.map((q) => (
                                    <li key={q.flag}>
                                        <strong className="text-foreground">
                                            {q.short}:
                                        </strong>{' '}
                                        {readHealthNote(data, q.note)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </SummaryCard>

            {/* Ringkasan Langkah 3 */}
            <SummaryCard
                title="3. Pendidikan, Minat & Kontak Darurat"
                onEdit={() => onJumpStep(3)}
            >
                <div className="grid gap-4 text-sm">
                    <div>
                        <p className="font-semibold text-muted-foreground">
                            Riwayat Pendidikan
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-5">
                            {data.educations.map((row, index) => (
                                <li key={index}>
                                    <span className="font-medium">
                                        {row.start_period} – {row.end_period}:
                                    </span>{' '}
                                    {row.school_name}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <dl className="grid gap-3 sm:grid-cols-2">
                        <Pair label="Hobi" value={data.hobbies} />
                        <Pair
                            label="Pernah ke Jepang / Visa"
                            value={data.japan_visit_history || 'Belum pernah'}
                        />
                        <Pair
                            label="Alasan / Motivasi IM Japan"
                            value={data.motivation}
                            wide
                        />
                    </dl>

                    {data.work_experiences.length > 0 && (
                        <div>
                            <p className="font-semibold text-muted-foreground">
                                Pengalaman Kerja
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-5">
                                {data.work_experiences.map((row, index) => (
                                    <li key={index}>
                                        <span className="font-medium">
                                            {row.start_period} –{' '}
                                            {row.end_period}:
                                        </span>{' '}
                                        {row.detail}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div>
                        <p className="font-semibold text-muted-foreground">
                            Kontak Darurat (Selain Orang Tua/Wali)
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-5">
                            {data.emergency_contacts.map((row, index) => (
                                <li key={index}>
                                    <strong>{row.name}</strong> ({row.relation},{' '}
                                    {row.age} th) — {row.phone}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </SummaryCard>

            {/* Ringkasan Langkah 4: 7 Berkas */}
            <SummaryCard
                title="4. Kelengkapan 7 Berkas & Persetujuan S&K"
                onEdit={() => onJumpStep(4)}
            >
                <ul className="grid gap-2.5 text-sm sm:grid-cols-2">
                    {SINGLE_KEYS.map((key) => {
                        const file = files[key];

                        return (
                            <li
                                key={key}
                                className="flex items-center gap-3 rounded-lg border p-3"
                            >
                                <FileText className="size-5 shrink-0 text-navy-600 dark:text-sun-400" />
                                <div className="min-w-0">
                                    <p className="font-semibold">
                                        {documentTypes[key].label}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {file
                                            ? `${file.name} (${formatSize(file.size)})`
                                            : 'Belum dipilih'}
                                    </p>
                                </div>
                            </li>
                        );
                    })}

                    <li className="flex items-start gap-3 rounded-lg border p-3 sm:col-span-2">
                        <FileText className="mt-0.5 size-5 shrink-0 text-navy-600 dark:text-sun-400" />
                        <div className="min-w-0">
                            <p className="font-semibold">
                                {documentTypes.ijazah.label} (
                                {files.ijazah.length} file)
                            </p>
                            {files.ijazah.length > 0 ? (
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {files.ijazah
                                        .map(
                                            (f) =>
                                                `${f.name} (${formatSize(f.size)})`,
                                        )
                                        .join(', ')}
                                </p>
                            ) : (
                                <p className="text-xs text-destructive">
                                    Belum dipilih
                                </p>
                            )}
                        </div>
                    </li>
                </ul>

                <p className="mt-3 text-xs text-muted-foreground">
                    Syarat &amp; Ketentuan Siswa LPK Saitama:{' '}
                    <strong className="text-foreground">
                        {data.terms_accepted
                            ? 'Sudah disetujui'
                            : 'Belum dicentang'}
                    </strong>
                </p>
            </SummaryCard>

            {/* Pernyataan Resmi */}
            <section className="grid gap-3 rounded-xl border-2 border-navy-800 bg-sun-50/70 p-5 dark:border-sun-400/60 dark:bg-navy-900/60">
                <h3 className="font-bold text-navy-900 dark:text-white">
                    Pernyataan Calon Siswa
                </h3>
                <label className="flex cursor-pointer items-start gap-3">
                    <Checkbox
                        id="declaration_accepted"
                        checked={data.declaration_accepted}
                        onCheckedChange={(checked) =>
                            onChange('declaration_accepted', checked === true)
                        }
                        className="mt-0.5"
                    />
                    <span className="text-sm leading-relaxed text-navy-900 dark:text-navy-100">
                        Saya menyatakan seluruh data yang diisi adalah benar,
                        lengkap, tanpa rekayasa, dan saya bersedia bertanggung
                        jawab menanggung segala konsekuensi risiko jika tidak
                        sesuai dengan kenyataan serta siap menerima sanksi atau
                        ketetapan yang berlaku dari LPK Saitama.
                    </span>
                </label>
                <InputError message={errors.declaration_accepted} />
            </section>
        </div>
    );
}

function SummaryCard({
    title,
    onEdit,
    children,
}: {
    title: string;
    onEdit: () => void;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-xl border bg-card">
            <header className="flex items-center justify-between gap-2 border-b px-5 py-3">
                <h3 className="font-bold text-navy-900 dark:text-white">
                    {title}
                </h3>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onEdit}
                >
                    <Pencil className="size-3.5" />
                    Ubah
                </Button>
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
            <dt className="text-xs font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="mt-0.5 font-medium whitespace-pre-line text-foreground">
                {value || '—'}
            </dd>
        </div>
    );
}
