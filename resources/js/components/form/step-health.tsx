import {
    describedBy,
    Field,
    NativeSelect,
    Segmented,
    YES_NO,
} from '@/components/form/fields';
import YesNoField from '@/components/form/yes-no-field';
import { Input } from '@/components/ui/input';
import { readHealthNote } from '@/lib/registration-form';
import type {
    HealthQuestionConfig,
    RegistrationFormData,
    SelectOption,
    YesNo,
} from '@/types';

type Props = {
    data: RegistrationFormData;
    errors: Record<string, string>;
    onChange: <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => void;
    options: {
        vision_status: SelectOption[];
        dominant_hand: SelectOption[];
    };
    healthQuestions: HealthQuestionConfig[];
};

const HEALTH_GROUPS = [
    {
        title: 'Riwayat Operasi, Tulang & Cedera',
        keys: ['has_surgery', 'has_fracture', 'has_sprain_dislocation'],
    },
    {
        title: 'Kondisi Kulit, Luka, Tato & Tindik',
        keys: [
            'has_lump_keloid',
            'has_scar',
            'has_birthmark',
            'has_tattoo',
            'has_piercing',
        ],
    },
    {
        title: 'Riwayat Penyakit & Organ Dalam',
        keys: [
            'has_contagious_disease',
            'has_serious_illness',
            'has_internal_organ_disorder',
            'takes_routine_medication',
        ],
    },
    {
        title: 'Anggota Gerak, Fisik, Gigi & Mata',
        keys: [
            'has_limb_disorder',
            'has_physical_disability',
            'has_cavities',
            'has_dentures',
            'has_eye_problem',
        ],
    },
];

export default function StepHealth({
    data,
    errors,
    onChange,
    options,
    healthQuestions,
}: Props) {
    const byKey = new Map(healthQuestions.map((q) => [q.flag, q]));

    return (
        <div className="grid gap-6">
            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        Data Fisik &amp; Kebiasaan
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Isi dengan jujur dan akurat sesuai kondisi tubuhmu saat
                        ini.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <Field
                        id="height_cm"
                        label="Tinggi Badan (cm)"
                        error={errors.height_cm}
                    >
                        <Input
                            id="height_cm"
                            type="number"
                            inputMode="numeric"
                            min={120}
                            max={220}
                            className="h-11"
                            value={data.height_cm}
                            onChange={(e) =>
                                onChange('height_cm', e.target.value)
                            }
                            placeholder="Contoh: 168"
                            {...describedBy('height_cm', errors.height_cm)}
                        />
                    </Field>

                    <Field
                        id="weight_kg"
                        label="Berat Badan (kg)"
                        error={errors.weight_kg}
                    >
                        <Input
                            id="weight_kg"
                            type="text"
                            inputMode="decimal"
                            className="h-11"
                            value={data.weight_kg}
                            onChange={(e) =>
                                onChange('weight_kg', e.target.value)
                            }
                            placeholder="Contoh: 60 atau 58.5"
                            {...describedBy('weight_kg', errors.weight_kg)}
                        />
                    </Field>

                    <Field
                        id="waist_cm"
                        label="Lingkar Pinggang (cm)"
                        error={errors.waist_cm}
                    >
                        <Input
                            id="waist_cm"
                            type="number"
                            inputMode="numeric"
                            min={45}
                            max={180}
                            className="h-11"
                            value={data.waist_cm}
                            onChange={(e) =>
                                onChange('waist_cm', e.target.value)
                            }
                            placeholder="Contoh: 76"
                            {...describedBy('waist_cm', errors.waist_cm)}
                        />
                    </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        id="vision_status"
                        label="Penglihatan"
                        error={errors.vision_status}
                    >
                        <NativeSelect
                            id="vision_status"
                            value={data.vision_status}
                            onChange={(e) =>
                                onChange('vision_status', e.target.value)
                            }
                            {...describedBy(
                                'vision_status',
                                errors.vision_status,
                            )}
                        >
                            <option value="">Pilih kondisi penglihatan</option>
                            {options.vision_status.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </Field>

                    <Field
                        id="dominant_hand"
                        label="Tangan Dominan"
                        error={errors.dominant_hand}
                        group
                    >
                        <Segmented
                            name="dominant_hand"
                            value={data.dominant_hand || null}
                            options={options.dominant_hand}
                            onChange={(value) =>
                                onChange('dominant_hand', value)
                            }
                            error={errors.dominant_hand}
                            labelledBy="dominant_hand-label"
                        />
                    </Field>

                    <Field
                        id="drinks_alcohol"
                        label="Minum Minuman Beralkohol?"
                        error={errors.drinks_alcohol}
                        group
                    >
                        <Segmented
                            name="drinks_alcohol"
                            value={data.drinks_alcohol}
                            options={YES_NO}
                            onChange={(value) =>
                                onChange('drinks_alcohol', value)
                            }
                            error={errors.drinks_alcohol}
                            labelledBy="drinks_alcohol-label"
                        />
                    </Field>

                    <Field
                        id="smokes"
                        label="Merokok?"
                        error={errors.smokes}
                        group
                    >
                        <Segmented
                            name="smokes"
                            value={data.smokes}
                            options={YES_NO}
                            onChange={(value) => onChange('smokes', value)}
                            error={errors.smokes}
                            labelledBy="smokes-label"
                        />
                    </Field>
                </div>
            </section>

            {HEALTH_GROUPS.map((group) => (
                <section
                    key={group.title}
                    className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6"
                >
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        {group.title}
                    </h2>
                    <div className="grid gap-3">
                        {group.keys.map((key) => {
                            const item = byKey.get(key);

                            if (!item) {
                                return null;
                            }

                            const flagKey =
                                item.flag as keyof RegistrationFormData;
                            const noteKey =
                                item.note as keyof RegistrationFormData;

                            return (
                                <YesNoField
                                    key={item.flag}
                                    name={item.flag}
                                    question={item.question}
                                    value={data[flagKey] as YesNo}
                                    onChange={(value) => {
                                        onChange(flagKey, value as never);

                                        if (!value) {
                                            onChange(noteKey, '' as never);
                                        }
                                    }}
                                    error={errors[item.flag]}
                                    noteName={item.note}
                                    note={readHealthNote(data, item.note)}
                                    onNoteChange={(value) =>
                                        onChange(noteKey, value as never)
                                    }
                                    noteError={errors[item.note]}
                                    noteRequired
                                    notePlaceholder="Jelaskan secara singkat dan jelas…"
                                />
                            );
                        })}
                    </div>
                </section>
            ))}
        </div>
    );
}
