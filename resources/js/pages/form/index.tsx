import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CalendarX2,
    CheckCircle2,
    Home,
    MessageCircle,
    RotateCcw,
    SendHorizontal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import StepBackground from '@/components/form/step-background';
import StepHealth from '@/components/form/step-health';
import StepPaymentTerms from '@/components/form/step-payment-terms';
import StepPersonal from '@/components/form/step-personal';
import StepReview from '@/components/form/step-review';
import Stepper from '@/components/form/stepper';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { whatsAppGreeting } from '@/content/landing';
import PublicLayout from '@/layouts/public-layout';
import { whatsAppUrl } from '@/lib/phone';
import {
    clearSavedDraft,
    FORM_STEPS,
    INITIAL_FILES,
    INITIAL_FORM_DATA,
    loadSavedDraft,
    saveDraft,
    stepForErrorKey,
    validateStep,
} from '@/lib/registration-form';
import type { RegionNames } from '@/lib/registration-form';
import { home } from '@/routes';
import { store as registerStore } from '@/routes/register';
import type {
    Contact,
    DocumentKey,
    DocumentTypeMeta,
    HealthQuestionConfig,
    PublicBatch,
    PublicPaymentInfo,
    PublicTermsDocument,
    RegistrationFiles,
    RegistrationFormData,
    SelectOption,
} from '@/types';

type Props = {
    contact: Contact;
    batches: PublicBatch[];
    payment: PublicPaymentInfo;
    terms: PublicTermsDocument | null;
    statement: PublicTermsDocument | null;
    options: {
        gender: SelectOption[];
        religion: SelectOption[];
        blood_type: SelectOption[];
        vision_status: SelectOption[];
        dominant_hand: SelectOption[];
    };
    healthQuestions: HealthQuestionConfig[];
    documentTypes: Record<DocumentKey, DocumentTypeMeta>;
};

export default function RegistrationFormPage({
    contact,
    batches,
    payment,
    terms,
    statement,
    options,
    healthQuestions,
    documentTypes,
}: Props) {
    const restored = useRef(loadSavedDraft());

    const resolveInitialBatchId = () => {
        const saved = restored.current?.data?.batch_id ?? '';
        const isStillOpen = batches.some((b) => String(b.id) === saved);

        if (isStillOpen) {
            return saved;
        }

        return batches.length === 1 ? String(batches[0].id) : '';
    };

    const [data, setData] = useState<RegistrationFormData>(() => ({
        ...INITIAL_FORM_DATA,
        ...restored.current?.data,
        batch_id: resolveInitialBatchId(),
        educations:
            restored.current?.data?.educations &&
            restored.current.data.educations.length > 0
                ? restored.current.data.educations
                : INITIAL_FORM_DATA.educations,
        work_experiences:
            restored.current?.data?.work_experiences ??
            INITIAL_FORM_DATA.work_experiences,
        emergency_contacts:
            restored.current?.data?.emergency_contacts &&
            restored.current.data.emergency_contacts.length > 0
                ? restored.current.data.emergency_contacts
                : INITIAL_FORM_DATA.emergency_contacts,
    }));

    const [regionNames, setRegionNames] = useState<RegionNames>(
        () => restored.current?.regionNames ?? {},
    );
    const [step, setStep] = useState<number>(() =>
        Math.min(Math.max(restored.current?.step ?? 1, 1), 4),
    );
    const [reached, setReached] = useState<number>(() =>
        Math.min(Math.max(restored.current?.reached ?? 1, 1), 4),
    );
    const [files, setFiles] = useState<RegistrationFiles>(INITIAL_FILES);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [savedLabel, setSavedLabel] = useState<string | null>(() =>
        restored.current ? 'Draf sebelumnya dipulihkan' : null,
    );

    useEffect(() => {
        if (batches.length === 0) {
            return;
        }

        const timer = window.setTimeout(() => {
            const now = new Date();
            saveDraft({
                data,
                step,
                reached,
                regionNames,
                savedAt: now.toISOString(),
            });
            setSavedLabel(
                `Tersimpan otomatis ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`,
            );
        }, 450);

        return () => window.clearTimeout(timer);
    }, [batches.length, data, step, reached, regionNames]);

    // Jika admin menutup semua angkatan, tampilkan pemberitahuan pendaftaran sedang tutup.
    if (batches.length === 0) {
        return (
            <PublicLayout contact={contact}>
                <Head title="Pendaftaran Sedang Ditutup" />
                <div className="mx-auto max-w-xl px-4 py-16 sm:py-24">
                    <div className="rounded-3xl border bg-card p-8 text-center shadow-sm sm:p-10">
                        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <CalendarX2 className="size-9" />
                        </span>
                        <h1 className="mt-5 text-2xl font-extrabold text-navy-900 dark:text-white">
                            Pendaftaran Angkatan Sedang Ditutup
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Saat ini belum ada angkatan pendaftaran Program
                            Reguler / IM Japan yang dibuka. Silakan hubungi
                            admin LPK Saitama melalui WhatsApp untuk menanyakan
                            jadwal pembukaan angkatan berikutnya.
                        </p>
                        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                            <Button
                                size="lg"
                                asChild
                                className="bg-green-700 text-white hover:bg-green-800"
                            >
                                <a
                                    href={whatsAppUrl(
                                        contact.whatsapp,
                                        whatsAppGreeting,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <MessageCircle className="size-5" />
                                    Tanya Jadwal Angkatan via WA
                                </a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href={home()}>
                                    <Home className="size-4" />
                                    Kembali ke Beranda
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </PublicLayout>
        );
    }

    const updateField = <K extends keyof RegistrationFormData>(
        key: K,
        value: RegistrationFormData[K],
    ) => {
        setData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => {
            if (!(key in prev)) {
                return prev;
            }

            const copy = { ...prev };
            delete copy[key];

            return copy;
        });
    };

    const scrollTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const goNext = () => {
        const stepErrors = validateStep(step, data, healthQuestions, files);

        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            scrollTop();

            return;
        }

        setErrors({});
        const next = Math.min(step + 1, FORM_STEPS.length);
        setStep(next);
        setReached((prev) => Math.max(prev, next));
        scrollTop();
    };

    const goPrev = () => {
        setErrors({});
        setStep((prev) => Math.max(1, prev - 1));
        scrollTop();
    };

    const resetForm = () => {
        if (
            !window.confirm(
                'Kosongkan seluruh isian formulir dan mulai ulang dari Langkah 1?',
            )
        ) {
            return;
        }

        clearSavedDraft();
        setData({
            ...INITIAL_FORM_DATA,
            batch_id: batches.length === 1 ? String(batches[0].id) : '',
        });
        setRegionNames({});
        setFiles(INITIAL_FILES);
        setStep(1);
        setReached(1);
        setErrors({});
        setSavedLabel('Formulir dikosongkan');
        scrollTop();
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const stepErrors = validateStep(5, data, healthQuestions, files);

        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);

            return;
        }

        const payload = {
            ...data,
            photo: files.photo,
            ktp: files.ktp,
            kk: files.kk,
            akta: files.akta,
            ijazah: files.ijazah,
            parent_ktp: files.parent_ktp,
            payment_proof: files.payment_proof,
        };

        router.post(registerStore.url(), payload, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => {
                setSubmitting(true);
                setErrors({});
            },
            onSuccess: () => {
                clearSavedDraft();
            },
            onError: (serverErrors) => {
                setErrors(serverErrors);
                const firstKey = Object.keys(serverErrors)[0];

                if (firstKey) {
                    const targetStep = stepForErrorKey(firstKey);
                    setStep(targetStep);
                    setReached((prev) => Math.max(prev, targetStep));
                }

                scrollTop();
            },
            onFinish: () => setSubmitting(false),
        });
    };

    const errorCount = Object.keys(errors).length;

    return (
        <PublicLayout contact={contact}>
            <Head title="Formulir Pendaftaran IM Japan" />

            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-[0.2em] text-royal-600 uppercase dark:text-sun-400">
                            LPK Saitama Magelang · Program Reguler / IM Japan
                        </p>
                        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
                            Formulir Pendaftaran Siswa Baru
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Langsung isi tanpa login. Progres isian tersimpan
                            otomatis di perangkat ini.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {savedLabel && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-medium text-navy-700 dark:bg-navy-900 dark:text-navy-200">
                                <CheckCircle2 className="size-3.5 text-green-600 dark:text-green-400" />
                                {savedLabel}
                            </span>
                        )}
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={resetForm}
                            className="text-muted-foreground"
                        >
                            <RotateCcw className="size-3.5" />
                            Reset
                        </Button>
                    </div>
                </div>

                <div className="mt-6 rounded-xl border bg-card p-4 shadow-xs">
                    <Stepper
                        step={step}
                        reached={reached}
                        onSelect={(target) => {
                            setErrors({});
                            setStep(target);
                            scrollTop();
                        }}
                    />
                </div>

                {errorCount > 0 && (
                    <div
                        role="alert"
                        className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
                    >
                        <p className="font-semibold">
                            Ada {errorCount} kolom yang perlu dilengkapi atau
                            diperbaiki pada langkah ini.
                        </p>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-6 grid gap-6"
                    noValidate
                >
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={data.website}
                        onChange={(e) => updateField('website', e.target.value)}
                        className="sr-only"
                        aria-hidden="true"
                    />

                    {step === 1 && (
                        <StepPersonal
                            batches={batches}
                            data={data}
                            errors={errors}
                            regionNames={regionNames}
                            onChange={updateField}
                            onRegionNamesChange={setRegionNames}
                            options={{
                                gender: options.gender,
                                religion: options.religion,
                                blood_type: options.blood_type,
                            }}
                        />
                    )}

                    {step === 2 && (
                        <StepHealth
                            data={data}
                            errors={errors}
                            onChange={updateField}
                            options={{
                                vision_status: options.vision_status,
                                dominant_hand: options.dominant_hand,
                            }}
                            healthQuestions={healthQuestions}
                        />
                    )}

                    {step === 3 && (
                        <StepBackground
                            data={data}
                            errors={errors}
                            onChange={updateField}
                        />
                    )}

                    {step === 4 && (
                        <StepPaymentTerms
                            contact={contact}
                            data={data}
                            errors={errors}
                            payment={payment}
                            terms={terms}
                            statement={statement}
                            documentTypes={documentTypes}
                            files={files}
                            onChange={updateField}
                            onSingleFileChange={(key, file) => {
                                setFiles((prev) => ({ ...prev, [key]: file }));
                                setErrors((prev) => {
                                    const copy = { ...prev };
                                    delete copy[key];

                                    return copy;
                                });
                            }}
                            onIjazahChange={(nextFiles) => {
                                setFiles((prev) => ({
                                    ...prev,
                                    ijazah: nextFiles,
                                }));
                                setErrors((prev) => {
                                    const copy = { ...prev };
                                    delete copy.ijazah;
                                    Object.keys(copy)
                                        .filter((k) => k.startsWith('ijazah.'))
                                        .forEach((k) => delete copy[k]);

                                    return copy;
                                });
                            }}
                            onFileError={(key, message) =>
                                setErrors((prev) => ({
                                    ...prev,
                                    [key]: message,
                                }))
                            }
                        />
                    )}

                    {step === 5 && (
                        <StepReview
                            batches={batches}
                            data={data}
                            errors={errors}
                            regionNames={regionNames}
                            files={files}
                            documentTypes={documentTypes}
                            options={{
                                gender: options.gender,
                                religion: options.religion,
                                vision_status: options.vision_status,
                                dominant_hand: options.dominant_hand,
                            }}
                            healthQuestions={healthQuestions}
                            onChange={updateField}
                            onJumpStep={(target) => {
                                setErrors({});
                                setStep(target);
                                scrollTop();
                            }}
                        />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
                        {step > 1 ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                onClick={goPrev}
                                disabled={submitting}
                            >
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Button>
                        ) : (
                            <span className="text-xs text-muted-foreground">
                                Langkah {step} dari {FORM_STEPS.length}
                            </span>
                        )}

                        {step < FORM_STEPS.length ? (
                            <Button
                                type="button"
                                size="lg"
                                onClick={goNext}
                                className="min-w-40"
                            >
                                Lanjut
                                <ArrowRight className="size-4" />
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                size="lg"
                                disabled={submitting}
                                className="min-w-48 bg-navy-700 text-white hover:bg-navy-600 dark:bg-sun-400 dark:text-navy-950 dark:hover:bg-sun-300"
                            >
                                {submitting ? (
                                    <Spinner />
                                ) : (
                                    <SendHorizontal className="size-4" />
                                )}
                                {submitting
                                    ? 'Mengirim Pendaftaran…'
                                    : 'Kirim Pendaftaran'}
                            </Button>
                        )}
                    </div>
                </form>
            </div>
        </PublicLayout>
    );
}
