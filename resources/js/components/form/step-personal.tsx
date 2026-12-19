import { CalendarCheck2, CheckCircle2 } from 'lucide-react';
import BirthDateField from '@/components/form/birth-date-field';
import {
    describedBy,
    Field,
    NativeSelect,
    Segmented,
    Textarea,
    YES_NO,
} from '@/components/form/fields';
import RegionCombobox from '@/components/form/region-combobox';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { normalizePhone } from '@/lib/phone';
import type { RegionNames } from '@/lib/registration-form';
import { cn } from '@/lib/utils';
import type { PublicBatch, RegistrationFormData, SelectOption } from '@/types';

type Props = {
    batches: PublicBatch[];
    data: RegistrationFormData;
    errors: Record<string, string>;
    regionNames: RegionNames;
    onChange: <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => void;
    onRegionNamesChange: (next: RegionNames) => void;
    options: {
        gender: SelectOption[];
        religion: SelectOption[];
        blood_type: SelectOption[];
    };
};

export default function StepPersonal({
    batches,
    data,
    errors,
    regionNames,
    onChange,
    onRegionNamesChange,
    options,
}: Props) {
    const selectedBatch = batches.find(
        (batch) => String(batch.id) === data.batch_id,
    );

    return (
        <div className="grid gap-6">
            {/* Pilihan / Informasi Angkatan Pendaftaran (diatur oleh admin) */}
            <section className="grid gap-4 rounded-xl border-2 border-navy-200 bg-navy-50/60 p-5 sm:p-6 dark:border-navy-700 dark:bg-navy-900/50">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy-700 text-sun-400">
                        <CalendarCheck2 className="size-5" />
                    </span>
                    <div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                            Angkatan Pendaftaran
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {batches.length === 1
                                ? 'Pendaftaranmu otomatis terdaftar pada angkatan aktif berikut.'
                                : 'Pilih angkatan pendaftaran yang ingin kamu ikuti.'}
                        </p>
                    </div>
                </div>

                {batches.length === 1 && selectedBatch ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-navy-700 bg-background p-4 dark:border-sun-400">
                        <div>
                            <p className="font-extrabold text-navy-900 dark:text-white">
                                {selectedBatch.name}
                                {selectedBatch.period_label && (
                                    <span className="ml-2 font-semibold text-royal-600 dark:text-sun-400">
                                        · {selectedBatch.period_label}
                                    </span>
                                )}
                            </p>
                            {selectedBatch.description && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {selectedBatch.description}
                                </p>
                            )}
                        </div>
                        <CheckCircle2 className="size-5 shrink-0 text-navy-700 dark:text-sun-400" />
                    </div>
                ) : (
                    <div
                        role="radiogroup"
                        aria-label="Pilih angkatan pendaftaran"
                        className="grid gap-3 sm:grid-cols-2"
                    >
                        {batches.map((batch) => {
                            const active = String(batch.id) === data.batch_id;

                            return (
                                <label
                                    key={batch.id}
                                    className={cn(
                                        'flex cursor-pointer items-start justify-between gap-3 rounded-xl border-2 bg-background p-4 transition select-none',
                                        active
                                            ? 'border-navy-700 ring-2 ring-navy-700/15 dark:border-sun-400 dark:ring-sun-400/20'
                                            : 'border-input hover:border-navy-300',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name="batch_id"
                                        value={String(batch.id)}
                                        checked={active}
                                        onChange={() =>
                                            onChange(
                                                'batch_id',
                                                String(batch.id),
                                            )
                                        }
                                        className="sr-only"
                                    />
                                    <div>
                                        <p className="font-bold text-navy-900 dark:text-white">
                                            {batch.name}
                                        </p>
                                        {batch.period_label && (
                                            <p className="text-xs font-semibold text-royal-600 dark:text-sun-400">
                                                {batch.period_label}
                                            </p>
                                        )}
                                        {batch.description && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {batch.description}
                                            </p>
                                        )}
                                    </div>
                                    <span
                                        className={cn(
                                            'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                                            active
                                                ? 'border-navy-700 bg-navy-700 text-white dark:border-sun-400 dark:bg-sun-400 dark:text-navy-950'
                                                : 'border-muted-foreground/40',
                                        )}
                                    >
                                        {active && (
                                            <span className="size-2 rounded-full bg-current" />
                                        )}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}

                <InputError message={errors.batch_id} />
            </section>

            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        Identitas Calon Siswa
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Isi sesuai dokumen resmi (KTP / Ijazah).
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        id="full_name"
                        label="Nama Lengkap"
                        error={errors.full_name}
                        className="sm:col-span-2"
                    >
                        <Input
                            id="full_name"
                            className="h-11"
                            value={data.full_name}
                            onChange={(e) =>
                                onChange('full_name', e.target.value)
                            }
                            placeholder="Nama lengkap sesuai KTP"
                            autoComplete="name"
                            {...describedBy('full_name', errors.full_name)}
                        />
                    </Field>

                    <Field
                        id="phone"
                        label="No. HP / WhatsApp Aktif"
                        error={errors.phone}
                        hint="Contoh: 081234567890 (awalan 08)"
                    >
                        <Input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            className="h-11"
                            value={data.phone}
                            onChange={(e) => onChange('phone', e.target.value)}
                            onBlur={(e) =>
                                onChange(
                                    'phone',
                                    normalizePhone(e.target.value),
                                )
                            }
                            placeholder="08…"
                            autoComplete="tel"
                            {...describedBy('phone', errors.phone, true)}
                        />
                    </Field>

                    <Field
                        id="email"
                        label="Alamat Email Aktif"
                        error={errors.email}
                    >
                        <Input
                            id="email"
                            type="email"
                            className="h-11"
                            value={data.email}
                            onChange={(e) => onChange('email', e.target.value)}
                            onBlur={(e) =>
                                onChange(
                                    'email',
                                    e.target.value.trim().toLowerCase(),
                                )
                            }
                            placeholder="nama@email.com"
                            autoComplete="email"
                            {...describedBy('email', errors.email)}
                        />
                    </Field>

                    <Field
                        id="birth_place"
                        label="Tempat Lahir"
                        error={errors.birth_place}
                    >
                        <Input
                            id="birth_place"
                            className="h-11"
                            value={data.birth_place}
                            onChange={(e) =>
                                onChange('birth_place', e.target.value)
                            }
                            placeholder="Kota / Kabupaten kelahiran"
                            {...describedBy('birth_place', errors.birth_place)}
                        />
                    </Field>

                    <Field
                        id="birth_date"
                        label="Tanggal Lahir"
                        error={errors.birth_date}
                    >
                        <BirthDateField
                            id="birth_date"
                            value={data.birth_date}
                            onChange={(value) => onChange('birth_date', value)}
                            invalid={Boolean(errors.birth_date)}
                            describedBy={
                                errors.birth_date
                                    ? 'birth_date-error'
                                    : undefined
                            }
                        />
                    </Field>

                    <Field
                        id="gender"
                        label="Jenis Kelamin"
                        error={errors.gender}
                        group
                    >
                        <Segmented
                            name="gender"
                            value={data.gender || null}
                            options={options.gender}
                            onChange={(value) => onChange('gender', value)}
                            error={errors.gender}
                            labelledBy="gender-label"
                        />
                    </Field>

                    <Field
                        id="is_married"
                        label="Status Menikah"
                        error={errors.is_married}
                        group
                    >
                        <Segmented
                            name="is_married"
                            value={data.is_married}
                            options={YES_NO}
                            onChange={(value) => onChange('is_married', value)}
                            error={errors.is_married}
                            labelledBy="is_married-label"
                        />
                    </Field>

                    <Field id="religion" label="Agama" error={errors.religion}>
                        <NativeSelect
                            id="religion"
                            value={data.religion}
                            onChange={(e) =>
                                onChange('religion', e.target.value)
                            }
                            {...describedBy('religion', errors.religion)}
                        >
                            <option value="">Pilih agama</option>
                            {options.religion.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </Field>

                    <Field
                        id="blood_type"
                        label="Golongan Darah"
                        optional
                        error={errors.blood_type}
                        hint="Jika belum tahu, boleh dikosongkan."
                    >
                        <NativeSelect
                            id="blood_type"
                            value={data.blood_type}
                            onChange={(e) =>
                                onChange('blood_type', e.target.value)
                            }
                            {...describedBy(
                                'blood_type',
                                errors.blood_type,
                                true,
                            )}
                        >
                            <option value="">Belum tahu / kosongkan</option>
                            {options.blood_type.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </Field>

                    <Field
                        id="social_media"
                        label="Media Sosial (FB / IG / Twitter)"
                        optional
                        error={errors.social_media}
                        hint="Contoh: IG @namaakun atau FB Nama Lengkap"
                        className="sm:col-span-2"
                    >
                        <Input
                            id="social_media"
                            className="h-11"
                            value={data.social_media}
                            onChange={(e) =>
                                onChange('social_media', e.target.value)
                            }
                            placeholder="Username Instagram / Facebook / Twitter"
                            {...describedBy(
                                'social_media',
                                errors.social_media,
                                true,
                            )}
                        />
                    </Field>
                </div>
            </section>

            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        Alamat Tempat Tinggal
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Pilih wilayah lalu tuliskan nama jalan, dusun, RT/RW,
                        dan nomor rumah.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        id="province_code"
                        label="Provinsi"
                        error={errors.province_code}
                    >
                        <RegionCombobox
                            id="province_code"
                            value={data.province_code}
                            parent={null}
                            enabled
                            selectedName={regionNames.province}
                            placeholder="Pilih provinsi"
                            disabledPlaceholder="Pilih provinsi"
                            searchPlaceholder="Cari provinsi…"
                            invalid={Boolean(errors.province_code)}
                            describedBy={
                                errors.province_code
                                    ? 'province_code-error'
                                    : undefined
                            }
                            onSelect={(code, name) => {
                                onChange('province_code', code);
                                onChange('city_code', '');
                                onChange('district_code', '');
                                onChange('village_code', '');
                                onRegionNamesChange({ province: name });
                            }}
                        />
                    </Field>

                    <Field
                        id="city_code"
                        label="Kota / Kabupaten"
                        error={errors.city_code}
                    >
                        <RegionCombobox
                            id="city_code"
                            value={data.city_code}
                            parent={data.province_code || null}
                            enabled={Boolean(data.province_code)}
                            selectedName={regionNames.city}
                            placeholder="Pilih kota/kabupaten"
                            disabledPlaceholder="Pilih provinsi dulu"
                            searchPlaceholder="Cari kota/kabupaten…"
                            invalid={Boolean(errors.city_code)}
                            describedBy={
                                errors.city_code ? 'city_code-error' : undefined
                            }
                            onSelect={(code, name) => {
                                onChange('city_code', code);
                                onChange('district_code', '');
                                onChange('village_code', '');
                                onRegionNamesChange({
                                    province: regionNames.province,
                                    city: name,
                                });
                            }}
                        />
                    </Field>

                    <Field
                        id="district_code"
                        label="Kecamatan"
                        optional
                        error={errors.district_code}
                    >
                        <RegionCombobox
                            id="district_code"
                            value={data.district_code}
                            parent={data.city_code || null}
                            enabled={Boolean(data.city_code)}
                            selectedName={regionNames.district}
                            placeholder="Pilih kecamatan"
                            disabledPlaceholder="Pilih kota/kabupaten dulu"
                            searchPlaceholder="Cari kecamatan…"
                            invalid={Boolean(errors.district_code)}
                            describedBy={
                                errors.district_code
                                    ? 'district_code-error'
                                    : undefined
                            }
                            onSelect={(code, name) => {
                                onChange('district_code', code);
                                onChange('village_code', '');
                                onRegionNamesChange({
                                    province: regionNames.province,
                                    city: regionNames.city,
                                    district: name,
                                });
                            }}
                        />
                    </Field>

                    <Field
                        id="village_code"
                        label="Desa / Kelurahan"
                        optional
                        error={errors.village_code}
                    >
                        <RegionCombobox
                            id="village_code"
                            value={data.village_code}
                            parent={data.district_code || null}
                            enabled={Boolean(data.district_code)}
                            selectedName={regionNames.village}
                            placeholder="Pilih desa/kelurahan"
                            disabledPlaceholder="Pilih kecamatan dulu"
                            searchPlaceholder="Cari desa/kelurahan…"
                            invalid={Boolean(errors.village_code)}
                            describedBy={
                                errors.village_code
                                    ? 'village_code-error'
                                    : undefined
                            }
                            onSelect={(code, name) => {
                                onChange('village_code', code);
                                onRegionNamesChange({
                                    ...regionNames,
                                    village: name,
                                });
                            }}
                        />
                    </Field>

                    <Field
                        id="address"
                        label="Detail Alamat (Jalan, Dusun, RT/RW, No. Rumah)"
                        error={errors.address}
                        className="sm:col-span-2"
                    >
                        <Textarea
                            id="address"
                            value={data.address}
                            onChange={(e) =>
                                onChange('address', e.target.value)
                            }
                            placeholder="Contoh: Dusun Krajan RT 02 / RW 04, Jl. Pahlawan No. 9"
                            {...describedBy('address', errors.address)}
                        />
                    </Field>
                </div>
            </section>

            <section className="grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                        Data Orang Tua / Wali
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Diperlukan untuk koordinasi persetujuan orang tua dan
                        laporan perkembangan siswa.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        id="parent_name"
                        label="Nama Orang Tua / Wali"
                        error={errors.parent_name}
                        className="sm:col-span-2"
                    >
                        <Input
                            id="parent_name"
                            className="h-11"
                            value={data.parent_name}
                            onChange={(e) =>
                                onChange('parent_name', e.target.value)
                            }
                            placeholder="Nama lengkap ayah / ibu / wali"
                            {...describedBy('parent_name', errors.parent_name)}
                        />
                    </Field>

                    <Field
                        id="parent_phone"
                        label="No. Telp / WA Orang Tua / Wali"
                        error={errors.parent_phone}
                    >
                        <Input
                            id="parent_phone"
                            type="tel"
                            inputMode="tel"
                            className="h-11"
                            value={data.parent_phone}
                            onChange={(e) =>
                                onChange('parent_phone', e.target.value)
                            }
                            onBlur={(e) =>
                                onChange(
                                    'parent_phone',
                                    normalizePhone(e.target.value),
                                )
                            }
                            placeholder="08…"
                            {...describedBy(
                                'parent_phone',
                                errors.parent_phone,
                            )}
                        />
                    </Field>

                    <Field
                        id="parent_occupation"
                        label="Pekerjaan Orang Tua / Wali"
                        error={errors.parent_occupation}
                    >
                        <Input
                            id="parent_occupation"
                            className="h-11"
                            value={data.parent_occupation}
                            onChange={(e) =>
                                onChange('parent_occupation', e.target.value)
                            }
                            placeholder="Contoh: Wiraswasta / Petani / Karyawan"
                            {...describedBy(
                                'parent_occupation',
                                errors.parent_occupation,
                            )}
                        />
                    </Field>
                </div>
            </section>
        </div>
    );
}
