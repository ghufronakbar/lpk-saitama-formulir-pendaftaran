import { Head, Link } from '@inertiajs/react';
import {
    Award,
    Building2,
    CalendarCheck2,
    CalendarClock,
    CircleCheck,
    ExternalLink,
    FileText,
    GraduationCap,
    MapPin,
    Mars,
    MessageCircle,
    Plus,
    Quote,
    ShieldCheck,
    Trophy,
    Venus,
} from 'lucide-react';
import type { ReactNode } from 'react';
import PartnerLogos from '@/components/landing/partner-logos';
import PrimaryCta, { ctaClassName } from '@/components/landing/primary-cta';
import Reveal from '@/components/landing/reveal';
import {
    aboutStats,
    educationRequirement,
    faqs,
    imJapanBenefits,
    imJapanStages,
    physicalRequirements,
    registrationSteps,
    studentRights,
    testimonials,
    trainingPillars,
    whatsAppGreeting,
} from '@/content/landing';
import type { ImJapanBenefit, PhysicalRequirement } from '@/content/landing';
import PublicLayout from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import { formatPhone, whatsAppUrl } from '@/lib/phone';
import { cn } from '@/lib/utils';
import { terms as termsRoute } from '@/routes';
import type {
    Contact,
    PublicBatch,
    PublicPaymentInfo,
    PublicTermsDocument,
} from '@/types';
import awardImg640 from '../../../images/landing/award-im-japan-640.webp';
import awardImg from '../../../images/landing/award-im-japan.webp';
import castle from '../../../images/landing/castle.webp';
import pagoda from '../../../images/landing/pagoda.webp';
import peserta1280 from '../../../images/landing/peserta-1280.webp';
import peserta768 from '../../../images/landing/peserta-768.webp';
import tim1280 from '../../../images/landing/tim-1280.webp';
import tim768 from '../../../images/landing/tim-768.webp';

type Props = {
    contact: Contact;
    since: number;
    skNumber: string;
    payment: PublicPaymentInfo;
    openBatches: PublicBatch[];
    terms: PublicTermsDocument | null;
    statement: PublicTermsDocument | null;
};

export default function Landing({
    contact,
    since,
    skNumber,
    payment,
    openBatches,
    terms,
}: Props) {
    return (
        <PublicLayout contact={contact}>
            <Head title="Pendaftaran Program IM Japan" />
            <Hero
                since={since}
                contact={contact}
                openBatches={openBatches}
                terms={terms}
            />
            <AwardShowcase since={since} skNumber={skNumber} />
            <ImJapanBenefitsSection />
            <TrainingAndFacilitiesSection payment={payment} />
            <RequirementsSection terms={terms} />
            <StepsAndStagesSection />
            <TestimonialsAndDocsSection since={since} contact={contact} />
            <FaqSection contact={contact} />
            <ClosingCta contact={contact} payment={payment} />
        </PublicLayout>
    );
}

function Hero({
    since,
    contact,
    openBatches,
    terms,
}: {
    since: number;
    contact: Contact;
    openBatches: PublicBatch[];
    terms: PublicTermsDocument | null;
}) {
    return (
        <section className="relative isolate overflow-hidden bg-white dark:bg-navy-950">
            <div
                aria-hidden
                className="absolute inset-y-0 left-0 flex w-2.5 flex-col bg-sun-400 sm:w-4 lg:w-10"
            >
                <span className="mt-[42vh] h-6 bg-momiji-400 sm:h-8" />
                <span className="h-40 bg-navy-700 sm:h-56" />
            </div>
            <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-[radial-gradient(var(--color-navy-100)_1.2px,transparent_1.2px)] [mask-image:linear-gradient(to_bottom,black,transparent_80%)] [background-size:22px_22px] dark:bg-[radial-gradient(var(--color-navy-800)_1.2px,transparent_1.2px)]"
            />

            <div className="relative mx-auto max-w-5xl px-6 pt-8 pb-52 text-center sm:px-12 sm:pt-12 sm:pb-64 lg:pb-60">
                <PartnerLogos />

                <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-navy-200 bg-navy-50 px-4 py-1.5 text-xs font-bold text-navy-800 sm:text-sm dark:border-navy-700 dark:bg-navy-900 dark:text-sun-300">
                    <Trophy className="size-4 text-momiji-500 dark:text-sun-400" />
                    LPK Mitra IM Japan &amp; Kemnaker RI Terbaik No. 1 di
                    Indonesia
                </p>

                <h1 className="mt-6 font-extrabold tracking-tight uppercase">
                    <span className="block text-2xl text-banner sm:text-4xl lg:text-5xl">
                        Program Persiapan Resmi
                    </span>
                    <span className="mt-1 block text-5xl leading-[0.95] text-banner sm:text-7xl lg:text-8xl">
                        Magang IM Japan
                    </span>
                    <span className="mt-5 inline-block -rotate-1 rounded-2xl border-[3px] border-navy-800 bg-sun-400 px-5 py-1.5 text-xl text-navy-900 shadow-[0_6px_0_var(--color-navy-800)] sm:px-7 sm:text-3xl lg:text-4xl">
                        Peluang Penghasilan 2 Digit di Jepang
                    </span>
                </h1>

                <p
                    lang="ja"
                    aria-hidden
                    className="mt-6 text-sm font-semibold tracking-[0.35em] text-royal-600 dark:text-sun-400"
                >
                    日本で夢を叶えよう
                </p>

                <p className="mx-auto mt-3 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
                    Persiapkan dirimu bersama{' '}
                    <strong className="text-foreground">
                        LPK Saitama Magelang
                    </strong>{' '}
                    (sejak {since}) mulai dari bahasa Jepang setara N4,
                    matematika, fisik, disiplin, wawancara, hingga pendampingan
                    seleksi resmi Kemnaker–IM Japan.{' '}
                    <strong className="text-foreground">
                        Gratis mengulang pendidikan hingga lolos seleksi!
                    </strong>
                </p>

                {openBatches.length > 0 && (
                    <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border-l-8 border-sun-400 bg-navy-700 py-2.5 pr-5 pl-4 text-left text-white shadow-md dark:bg-navy-800">
                        <CalendarCheck2 className="size-5 shrink-0 text-sun-400" />
                        <span className="text-sm leading-tight">
                            <span className="text-navy-100">
                                Pendaftaran Dibuka:{' '}
                            </span>
                            <strong className="font-extrabold">
                                {openBatches
                                    .map((b) => b.full_label)
                                    .join(' / ')}
                            </strong>
                        </span>
                    </div>
                )}

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <PrimaryCta size="lg" label="Isi Formulir Pendaftaran" />
                    {terms && (
                        <Link
                            href={termsRoute()}
                            className={ctaClassName({
                                tone: 'navy',
                                size: 'lg',
                                className: 'w-full sm:w-auto',
                            })}
                        >
                            <FileText className="size-5" />
                            Baca Syarat &amp; Ketentuan
                        </Link>
                    )}
                </div>

                <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-navy-800 dark:text-navy-100">
                    {[
                        'Langsung isi formulir tanpa bikin akun',
                        'Terbuka untuk Laki-laki & Perempuan',
                        'Belajar dari nol hingga setara N4',
                        'Pendampingan resmi seleksi IM Japan',
                    ].map((item) => (
                        <li key={item} className="flex items-center gap-1.5">
                            <CircleCheck className="size-4 text-royal-600 dark:text-sun-400" />
                            {item}
                        </li>
                    ))}
                </ul>

                <p className="mt-5 text-sm text-muted-foreground">
                    Ingin konsultasi dulu sebelum mendaftar?{' '}
                    <a
                        href={whatsAppUrl(contact.whatsapp, whatsAppGreeting)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy-700 underline underline-offset-4 hover:text-royal-600 dark:text-sun-400"
                    >
                        Hubungi Admin WhatsApp ({formatPhone(contact.whatsapp)})
                    </a>
                </p>
            </div>

            <img
                src={castle}
                alt=""
                aria-hidden
                width={476}
                height={363}
                decoding="async"
                className="pointer-events-none absolute bottom-0 left-2.5 w-[52%] max-w-[420px] select-none sm:left-4 sm:w-[40%] lg:left-10 lg:w-[30%]"
            />
            <img
                src={pagoda}
                alt=""
                aria-hidden
                width={290}
                height={513}
                decoding="async"
                className="pointer-events-none absolute right-0 bottom-0 h-52 w-auto select-none sm:h-72 lg:h-96"
            />
        </section>
    );
}

type SectionProps = {
    id: string;
    eyebrow: string;
    title: string;
    intro?: ReactNode;
    tone?: 'default' | 'navy';
    className?: string;
    children: ReactNode;
};

function Section({
    id,
    eyebrow,
    title,
    intro,
    tone = 'default',
    className,
    children,
}: SectionProps) {
    const navy = tone === 'navy';

    return (
        <section
            id={id}
            className={cn(
                'scroll-mt-20 py-16 sm:py-24',
                navy && 'bg-navy-700 text-white dark:bg-navy-900',
                className,
            )}
        >
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
                <Reveal className="mx-auto max-w-2xl text-center">
                    <Eyebrow onNavy={navy}>{eyebrow}</Eyebrow>
                    <h2
                        className={cn(
                            'mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl',
                            navy
                                ? 'text-white'
                                : 'text-royal-600 dark:text-white',
                        )}
                    >
                        {title}
                    </h2>
                    <TitleRule onNavy={navy} className="mx-auto" />
                    {intro && (
                        <p
                            className={cn(
                                'mt-4 text-pretty',
                                navy
                                    ? 'text-navy-100'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {intro}
                        </p>
                    )}
                </Reveal>
                <div className="mt-12">{children}</div>
            </div>
        </section>
    );
}

function Eyebrow({
    children,
    onNavy = false,
}: {
    children: ReactNode;
    onNavy?: boolean;
}) {
    return (
        <p
            className={cn(
                'inline-block rounded-sm px-3 py-1.5 text-xs font-bold tracking-[0.18em] uppercase sm:text-sm',
                onNavy
                    ? 'bg-sun-400 text-navy-900'
                    : 'bg-navy-700 text-white dark:bg-sun-400 dark:text-navy-900',
            )}
        >
            {children}
        </p>
    );
}

function TitleRule({
    onNavy = false,
    className,
}: {
    onNavy?: boolean;
    className?: string;
}) {
    return (
        <span aria-hidden className={cn('mt-4 flex h-1.5 w-28', className)}>
            <span className="flex-[3] bg-sun-400" />
            <span
                className={cn(
                    'flex-1',
                    onNavy ? 'bg-white' : 'bg-royal-600 dark:bg-white',
                )}
            />
        </span>
    );
}

function AwardShowcase({
    since,
    skNumber,
}: {
    since: number;
    skNumber: string;
}) {
    return (
        <section
            id="penghargaan"
            className="scroll-mt-20 border-y bg-navy-50/70 py-16 sm:py-24 dark:bg-navy-900/50"
        >
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 sm:px-10 lg:grid-cols-[1.05fr_0.95fr]">
                <Reveal>
                    <Eyebrow>Prestasi Nasional</Eyebrow>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-balance text-royal-600 sm:text-4xl dark:text-white">
                        LPK Mitra IM Japan &amp; Kemnaker RI Terbaik Nomor 1 di
                        Indonesia
                    </h2>
                    <TitleRule />
                    <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground">
                        Pada <strong>25 November 2026 di Jakarta</strong>, LPK
                        Saitama Magelang dianugerahi{' '}
                        <strong className="text-foreground">
                            Penghargaan LPK Terbaik I Tahun 2026
                        </strong>{' '}
                        oleh Kementerian Ketenagakerjaan RI bersama IM Japan
                        atas kontribusi dan partisipasi aktif dalam melatih dan
                        menyiapkan SDM kompeten untuk program pemagangan ke
                        Jepang.
                    </p>
                    <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
                        Bukan sekadar tempat kursus bahasa — LPK Saitama
                        membangun kesiapan bahasa, fisik, mental, disiplin, dan
                        dokumen secara nyata agar calon peserta datang ke
                        seleksi dengan bekal matang.
                    </p>

                    <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
                        {aboutStats(since).map((stat) => (
                            <div
                                key={stat.label}
                                className="flex flex-col rounded-xl border bg-card p-4 shadow-xs"
                            >
                                <dt className="text-xs text-muted-foreground sm:text-sm">
                                    {stat.label}
                                </dt>
                                <dd className="order-first text-2xl font-extrabold text-navy-700 dark:text-sun-400">
                                    {stat.value}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <ShieldCheck className="size-4 text-royal-600 dark:text-sun-400" />
                        Lembaga resmi terdaftar · SK Disnakertrans Nomor:{' '}
                        {skNumber}
                    </p>
                </Reveal>

                <Reveal delay={100}>
                    <div className="relative overflow-hidden rounded-3xl border-[3px] border-navy-800 bg-white p-3 shadow-[0_8px_0_var(--color-navy-800)] sm:p-4">
                        <img
                            src={awardImg}
                            srcSet={`${awardImg640} 640w, ${awardImg} 1080w`}
                            sizes="(min-width: 1024px) 480px, 92vw"
                            alt="Penerimaan Penghargaan LPK Saitama Terbaik Nomor 1 di Indonesia oleh IM Japan dan Kemnaker RI, Jakarta 25 November 2026"
                            width={1080}
                            height={1306}
                            loading="lazy"
                            decoding="async"
                            className="mx-auto w-full rounded-2xl object-contain"
                        />
                        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-navy-700 px-4 py-3 text-white">
                            <div className="flex items-center gap-2.5">
                                <Award className="size-6 shrink-0 text-sun-400" />
                                <p className="text-xs leading-snug font-bold sm:text-sm">
                                    Penghargaan LPK Terbaik I — Kemnaker RI
                                    &amp; IM Japan (Jakarta, 25 Nov 2026)
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function ImJapanBenefitsSection() {
    return (
        <Section
            id="benefit"
            eyebrow="Benefit Program IM Japan"
            title="Bukan hanya peluang penghasilan 2 digit"
            intro="Setelah lolos seleksi dan mengikuti program resmi Kemnaker RI – IM Japan sesuai ketentuan, peserta memperoleh dukungan lengkap sejak sebelum berangkat hingga selesai program."
            tone="navy"
        >
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {imJapanBenefits.map((benefit, index) => (
                    <li
                        key={benefit.title}
                        className={cn(
                            benefit.featured && 'sm:col-span-2 lg:col-span-3',
                        )}
                    >
                        <Reveal delay={index * 60} className="h-full">
                            <ImJapanBenefitCard benefit={benefit} />
                        </Reveal>
                    </li>
                ))}
            </ul>

            <Reveal className="mt-8 rounded-2xl border border-white/15 bg-navy-800/70 p-5 text-sm leading-relaxed text-navy-100">
                <strong className="text-sun-300">Catatan penting:</strong>{' '}
                Nominal yen dan rupiah di atas merupakan gambaran benefit resmi
                Program IM Japan. Nilai aktual, waktu penerimaan, dan kelayakan
                mengikuti ketentuan resmi program, status peserta, bidang
                penempatan, masa program, serta kurs yang berlaku.
            </Reveal>
        </Section>
    );
}

function ImJapanBenefitCard({ benefit }: { benefit: ImJapanBenefit }) {
    if (benefit.featured) {
        return (
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border-[3px] border-navy-950 bg-sun-400 p-6 text-navy-900 shadow-[0_6px_0_var(--color-navy-950)] sm:flex-row sm:items-center sm:p-8">
                <div className="flex items-start gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-navy-800 text-sun-400">
                        <benefit.icon className="size-7" />
                    </span>
                    <div>
                        <p className="text-xs font-extrabold tracking-wider uppercase">
                            {benefit.badge}
                        </p>
                        <h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                            {benefit.title}{' '}
                            <span className="inline-block rounded-md bg-navy-800 px-2 py-0.5 text-base font-bold text-sun-400 sm:text-lg">
                                {benefit.highlight}
                            </span>
                        </h3>
                        <p className="mt-2 max-w-2xl text-sm text-navy-800 sm:text-base">
                            {benefit.body}
                        </p>
                    </div>
                </div>
                <PrimaryCta
                    tone="navy"
                    label="Daftar Sekarang"
                    className="shrink-0 max-sm:w-full"
                />
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col rounded-2xl bg-white p-5 text-navy-900 shadow-sm dark:bg-navy-950 dark:text-white dark:ring-1 dark:ring-white/10">
            <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-navy-800 bg-sun-400 text-navy-900">
                    <benefit.icon className="size-5" />
                </span>
                <div>
                    <p className="text-xs font-bold tracking-wide text-royal-600 uppercase dark:text-sun-400">
                        {benefit.badge}
                    </p>
                    <h3 className="text-lg leading-tight font-extrabold">
                        {benefit.title}
                    </h3>
                </div>
            </div>
            <p className="mt-2 text-xs font-bold text-navy-700 dark:text-navy-200">
                {benefit.highlight}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {benefit.body}
            </p>
        </div>
    );
}

function TrainingAndFacilitiesSection({
    payment,
}: {
    payment: PublicPaymentInfo;
}) {
    return (
        <Section
            id="fasilitas"
            eyebrow="Yang Kamu Bangun di LPK Saitama"
            title="Kurikulum terstruktur, fasilitas lengkap, dan biaya transparan"
            intro="Belum bisa bahasa Jepang bukan alasan berhenti. Di LPK Saitama, semua dipersiapkan bertahap bersama sensei berpengalaman."
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {trainingPillars.map((pillar, index) => (
                    <Reveal
                        key={pillar.title}
                        delay={index * 50}
                        className="flex gap-4 rounded-2xl border bg-card p-5 shadow-xs"
                    >
                        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy-700 font-extrabold text-sun-400">
                            <span lang="ja" className="text-xl">
                                {pillar.kanji}
                            </span>
                        </span>
                        <div>
                            <h3 className="font-bold text-navy-900 dark:text-white">
                                {pillar.title}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                {pillar.body}
                            </p>
                        </div>
                    </Reveal>
                ))}
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                <Reveal className="rounded-2xl border bg-navy-50/70 p-6 sm:p-7 dark:bg-navy-900/50">
                    <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">
                        Hak &amp; Fasilitas Siswa LPK Saitama
                    </h3>
                    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                        {studentRights.map((item) => (
                            <li
                                key={item.title}
                                className={cn(
                                    'rounded-xl border p-4',
                                    item.highlight
                                        ? 'border-navy-800 bg-sun-400 text-navy-900 shadow-xs'
                                        : 'bg-card',
                                )}
                            >
                                <div className="flex items-center gap-2 font-bold">
                                    <item.icon className="size-5 shrink-0" />
                                    {item.title}
                                </div>
                                <p
                                    className={cn(
                                        'mt-1.5 text-sm leading-relaxed',
                                        item.highlight
                                            ? 'text-navy-800'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    {item.body}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-4 border-t pt-4 text-xs text-muted-foreground sm:text-sm">
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarClock className="size-4 text-royal-600 dark:text-sun-400" />
                            Belajar 5 hari/minggu (Selasa–Sabtu; sesi pagi/siang
                            + Jumat full day)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Building2 className="size-4 text-royal-600 dark:text-sun-400" />
                            Tersedia asrama khusus laki-laki (opsional)
                        </span>
                    </div>
                </Reveal>

                <Reveal className="flex flex-col justify-between rounded-2xl border-2 border-navy-800 bg-navy-700 p-6 text-white shadow-md sm:p-7 dark:bg-navy-900">
                    <div>
                        <p className="inline-block rounded bg-sun-400 px-2.5 py-1 text-xs font-extrabold tracking-wider text-navy-900 uppercase">
                            Transparansi Biaya
                        </p>
                        <h3 className="mt-3 text-xl font-extrabold">
                            Rincian Biaya Pendidikan
                        </h3>
                        <dl className="mt-5 space-y-4 text-sm">
                            <div className="flex items-baseline justify-between gap-4 border-b border-white/15 pb-3">
                                <dt className="text-navy-100">
                                    Biaya Pendaftaran (saat registrasi)
                                </dt>
                                <dd className="text-lg font-extrabold text-sun-400">
                                    {formatRupiah(payment.registration_fee)}
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4 border-b border-white/15 pb-3">
                                <dt className="text-navy-100">
                                    Paket Pendidikan Lengkap
                                    <span className="block text-xs text-navy-200">
                                        Bisa dicicil 2× (DP Rp 4.500.000 + bulan
                                        ke-2 Rp 4.500.000)
                                    </span>
                                </dt>
                                <dd className="text-base font-extrabold text-white">
                                    Rp 9.000.000
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="text-navy-100">
                                    Asrama Laki-laki (opsional)
                                </dt>
                                <dd className="font-bold text-white">
                                    Rp 400.000 / 4 bln
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="mt-6 border-t border-white/15 pt-4">
                        <p className="text-xs leading-relaxed text-navy-200">
                            Transfer hanya melalui rekening resmi LPK Saitama
                            yang tertera pada formulir pendaftaran.
                        </p>
                        <PrimaryCta
                            size="md"
                            label="Daftar & Lihat Rekening"
                            className="mt-4 w-full"
                        />
                    </div>
                </Reveal>
            </div>
        </Section>
    );
}

function RequirementsSection({ terms }: { terms: PublicTermsDocument | null }) {
    return (
        <Section
            id="persyaratan"
            eyebrow="Persyaratan Program IM Japan"
            title="Cek syarat lebih awal sebelum mendaftar"
            intro="Sesuai dokumen Syarat dan Ketentuan Siswa LPK Saitama (terbuka untuk calon siswa Laki-laki & Perempuan)."
            className="bg-navy-50/60 dark:bg-navy-900/40"
        >
            <div className="mx-auto max-w-5xl">
                <Reveal className="flex flex-col items-start gap-4 rounded-2xl border-[3px] border-navy-800 bg-sun-400 p-5 text-navy-900 shadow-[0_6px_0_var(--color-navy-800)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div className="flex items-center gap-4">
                        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-navy-800 text-sun-400">
                            <GraduationCap className="size-7" />
                        </span>
                        <div>
                            <p className="text-xs font-bold tracking-wider uppercase sm:text-sm">
                                Pendidikan Terakhir
                            </p>
                            <p className="text-xl font-extrabold sm:text-2xl">
                                {educationRequirement}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-navy-800 sm:text-sm">
                                Jurusan non-teknik dibantu koordinasi pelatihan
                                teknik BLK (MoU BLK Kota Magelang).
                            </p>
                        </div>
                    </div>
                </Reveal>

                <Reveal className="mt-8 overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <h3 className="border-b-4 border-sun-400 bg-royal-600 px-5 py-4 text-lg font-extrabold text-white uppercase sm:px-6 dark:bg-royal-700">
                        Persyaratan Fisik &amp; Kesehatan
                    </h3>
                    <div
                        aria-hidden
                        className="hidden grid-cols-[13rem_1fr_1fr] border-b bg-royal-50 text-sm font-bold text-royal-700 md:grid dark:bg-navy-900/60 dark:text-navy-100"
                    >
                        <span className="px-6 py-3">Kriteria</span>
                        <span className="flex items-center gap-1.5 px-6 py-3">
                            <Mars className="size-4" /> Laki-laki
                        </span>
                        <span className="flex items-center gap-1.5 px-6 py-3">
                            <Venus className="size-4" /> Perempuan
                        </span>
                    </div>
                    <ul className="divide-y">
                        {physicalRequirements.map((requirement) => (
                            <RequirementRow
                                key={requirement.label}
                                requirement={requirement}
                            />
                        ))}
                    </ul>
                </Reveal>

                <Reveal className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-navy-300 bg-background p-6 sm:flex-row dark:border-navy-700">
                    <div>
                        <p className="font-bold text-navy-900 dark:text-white">
                            Ingin membaca detail kesamaptaan fisik, tata tertib,
                            dan ketentuan lengkap?
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Baca dokumen resmi Syarat dan Ketentuan Siswa LPK
                            Saitama sebelum mengisi formulir.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                        {terms && (
                            <Link
                                href={termsRoute()}
                                className={ctaClassName({
                                    tone: 'navy',
                                    size: 'md',
                                })}
                            >
                                <FileText className="size-4" />
                                Preview PDF S&amp;K
                            </Link>
                        )}
                        <PrimaryCta size="md" label="Lanjut Daftar" />
                    </div>
                </Reveal>
            </div>
        </Section>
    );
}

function RequirementRow({ requirement }: { requirement: PhysicalRequirement }) {
    const valueClass = 'px-5 pb-4 text-sm sm:px-6 md:py-4 md:text-base';
    const genderLabel = (icon: ReactNode, text: string) => (
        <span className="mb-1 flex items-center gap-1 text-xs font-bold tracking-wide text-muted-foreground uppercase md:sr-only">
            {icon}
            {text}
        </span>
    );

    return (
        <li className="grid grid-cols-2 md:grid-cols-[13rem_1fr_1fr]">
            <p className="col-span-2 flex items-center gap-2.5 px-5 pt-4 pb-2 font-bold text-navy-800 sm:px-6 md:col-span-1 md:items-start md:pb-4 dark:text-white">
                <requirement.icon className="size-5 shrink-0 text-royal-600 dark:text-sun-400" />
                {requirement.label}
            </p>
            {'both' in requirement ? (
                <p className={cn(valueClass, 'col-span-2')}>
                    {genderLabel(null, 'Laki-laki & perempuan')}
                    {requirement.both}
                </p>
            ) : (
                <>
                    <p className={valueClass}>
                        {genderLabel(
                            <Mars className="size-3.5" />,
                            'Laki-laki',
                        )}
                        {requirement.male}
                    </p>
                    <p className={valueClass}>
                        {genderLabel(
                            <Venus className="size-3.5" />,
                            'Perempuan',
                        )}
                        {requirement.female}
                    </p>
                </>
            )}
        </li>
    );
}

function StepsAndStagesSection() {
    return (
        <Section
            id="alur"
            eyebrow="Alur Pendaftaran"
            title="4 langkah mudah, langsung online tanpa login"
            intro="Isianmu tersimpan otomatis di browser agar tidak perlu mengulang jika halaman termuat ulang."
        >
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                <div
                    aria-hidden
                    className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-navy-300)_0_8px,transparent_8px_16px)] lg:block"
                />
                {registrationSteps.map((step, index) => (
                    <li key={step.title}>
                        <Reveal
                            delay={index * 80}
                            className="relative flex flex-col items-center text-center"
                        >
                            <span className="relative grid size-14 place-items-center rounded-full border-4 border-navy-50 bg-navy-700 text-white shadow-md dark:border-navy-900">
                                <step.icon className="size-6" />
                            </span>
                            <span className="mt-4 text-xs font-bold tracking-wider text-royal-600 uppercase dark:text-sun-400">
                                Langkah {index + 1}
                            </span>
                            <h3 className="mt-1 text-lg font-bold text-navy-800 dark:text-white">
                                {step.title}
                            </h3>
                            <p className="mt-2 max-w-64 text-sm text-muted-foreground">
                                {step.body}
                            </p>
                        </Reveal>
                    </li>
                ))}
            </ol>

            <Reveal className="mt-14 rounded-2xl border bg-card p-6 sm:p-8">
                <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">
                    Ringkasan Tahapan Program IM Japan Hingga Berangkat
                </h3>
                <ol className="mt-5 grid gap-3 sm:grid-cols-5">
                    {imJapanStages.map((stage, index) => (
                        <li
                            key={stage}
                            className="flex flex-col rounded-xl bg-navy-50/70 p-4 dark:bg-navy-900/60"
                        >
                            <span className="inline-flex size-7 items-center justify-center rounded-full bg-navy-700 text-xs font-extrabold text-sun-400">
                                {index + 1}
                            </span>
                            <p className="mt-3 text-sm leading-snug font-medium text-navy-900 dark:text-navy-100">
                                {stage}
                            </p>
                        </li>
                    ))}
                </ol>
            </Reveal>
        </Section>
    );
}

function TestimonialsAndDocsSection({
    since,
    contact,
}: {
    since: number;
    contact: Contact;
}) {
    return (
        <section
            id="alumni"
            className="scroll-mt-20 overflow-hidden bg-navy-50/60 py-16 sm:py-24 dark:bg-navy-900/40"
        >
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
                <Reveal className="mx-auto max-w-2xl text-center">
                    <Eyebrow>Bukti Proses Nyata</Eyebrow>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-royal-600 sm:text-4xl dark:text-white">
                        Cerita alumni &amp; kegiatan LPK Saitama
                    </h2>
                    <TitleRule className="mx-auto" />
                    <p className="mt-4 text-muted-foreground">
                        Mereka juga memulai dari tahap belajar dasar. Semua
                        berawal dari keberanian mengambil langkah pertama.
                    </p>
                </Reveal>

                <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {testimonials.map((item, index) => (
                        <li key={item.name}>
                            <Reveal
                                delay={index * 50}
                                className="flex h-full flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs"
                            >
                                <div>
                                    <Quote className="size-6 text-sun-500" />
                                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                        “{item.quote}”
                                    </p>
                                </div>
                                <div className="mt-4 border-t pt-3">
                                    <p className="font-bold text-navy-900 dark:text-white">
                                        {item.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Alumni LPK Saitama · {item.origin}
                                    </p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ul>

                <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
                    <Reveal className="relative mr-4 mb-8 sm:mr-8">
                        <div
                            aria-hidden
                            className="absolute -top-4 -left-4 -z-0 size-28 rounded-2xl bg-sun-400"
                        />
                        <img
                            src={peserta1280}
                            srcSet={`${peserta768} 768w, ${peserta1280} 1280w`}
                            sizes="(min-width: 1024px) 540px, 92vw"
                            alt="Peserta pelatihan LPK Saitama berfoto bersama di aula"
                            width={1280}
                            height={678}
                            loading="lazy"
                            decoding="async"
                            className="relative aspect-[16/10] w-full rounded-2xl object-cover shadow-xl ring-1 ring-black/5"
                        />
                        <img
                            src={tim768}
                            srcSet={`${tim768} 768w, ${tim1280} 1280w`}
                            sizes="(min-width: 1024px) 250px, 45vw"
                            alt="Tim PT Saitama Juara Mendunia di kantor LPK Saitama Magelang"
                            width={768}
                            height={546}
                            loading="lazy"
                            decoding="async"
                            className="absolute -right-4 -bottom-10 aspect-[4/3] w-[46%] rounded-xl border-4 border-background object-cover shadow-lg sm:-right-8"
                        />
                    </Reveal>

                    <Reveal>
                        <Eyebrow>Lokasi Pelatihan</Eyebrow>
                        <h3 className="mt-2 text-2xl font-extrabold text-royal-600 sm:text-3xl dark:text-white">
                            LPK Saitama Magelang (Sejak {since})
                        </h3>
                        <TitleRule />
                        <p className="mt-4 leading-relaxed text-muted-foreground">
                            Berlokasi di Mertoyudan, Kabupaten Magelang, Jawa
                            Tengah, LPK Saitama melatih ribuan pemuda-pemudi
                            Indonesia untuk siap menghadapi seleksi dan dunia
                            kerja Jepang secara resmi melalui IM Japan.
                        </p>
                        <p className="mt-4 flex items-start gap-2 text-sm font-medium text-navy-900 dark:text-navy-100">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-royal-600 dark:text-sun-400" />
                            {contact.address}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <a
                                href={contact.maps_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-xl border border-input bg-card px-4 py-2.5 text-sm font-semibold text-navy-800 hover:bg-accent dark:text-white"
                            >
                                Buka di Google Maps
                                <ExternalLink className="size-4" />
                            </a>
                            <a
                                href={contact.links.company}
                                target="_blank"
                                rel="noopener"
                                className="inline-flex items-center gap-2 rounded-xl border border-input bg-card px-4 py-2.5 text-sm font-semibold text-navy-800 hover:bg-accent dark:text-white"
                            >
                                Website PT Saitama
                                <ExternalLink className="size-4" />
                            </a>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

function FaqSection({ contact }: { contact: Contact }) {
    return (
        <Section id="faq" eyebrow="FAQ" title="Pertanyaan yang sering diajukan">
            <Reveal className="mx-auto max-w-3xl divide-y rounded-2xl border bg-card">
                {faqs.map((faq) => (
                    <details key={faq.q} className="group px-5 sm:px-6">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold text-navy-800 marker:hidden dark:text-white [&::-webkit-details-marker]:hidden">
                            {faq.q}
                            <Plus className="size-5 shrink-0 text-navy-500 transition-transform group-open:rotate-45 dark:text-sun-400" />
                        </summary>
                        <p className="-mt-1 pb-5 leading-relaxed text-muted-foreground">
                            {faq.a}
                        </p>
                    </details>
                ))}
            </Reveal>
            <p className="mt-8 text-center text-sm text-muted-foreground">
                Masih ada pertanyaan tentang syarat atau pembayaran?{' '}
                <a
                    href={whatsAppUrl(contact.whatsapp, whatsAppGreeting)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-navy-700 underline underline-offset-4 dark:text-sun-400"
                >
                    <MessageCircle className="size-4" />
                    Tanya Admin lewat WhatsApp
                </a>
            </p>
        </Section>
    );
}

function ClosingCta({
    contact,
    payment,
}: {
    contact: Contact;
    payment: PublicPaymentInfo;
}) {
    return (
        <section className="px-4 pb-20 sm:px-10 sm:pb-24">
            <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border-[3px] border-navy-800 bg-sun-400 px-6 py-14 text-center text-navy-900 shadow-[0_8px_0_var(--color-navy-800)] sm:px-12 sm:py-20">
                <span
                    aria-hidden
                    lang="ja"
                    className="pointer-events-none absolute -right-6 -bottom-12 text-[9rem] leading-none font-black text-navy-900/[0.07] select-none sm:text-[12rem]"
                >
                    頑張って
                </span>
                <h2 className="relative text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
                    Siap Memulai Langkahmu ke Jepang?
                </h2>
                <p className="relative mx-auto mt-4 max-w-2xl text-navy-800">
                    Isi formulir pendaftaran online Program Reguler / IM Japan
                    sekarang — tanpa perlu membuat akun. Biaya pendaftaran{' '}
                    <strong>{formatRupiah(payment.registration_fee)}</strong>{' '}
                    dengan garansi gratis mengulang kelas hingga lolos seleksi.
                </p>
                <div className="relative mt-8 flex flex-wrap justify-center gap-3">
                    <PrimaryCta
                        tone="navy"
                        size="lg"
                        label="Isi Formulir Pendaftaran"
                    />
                    <a
                        href={whatsAppUrl(contact.whatsapp, whatsAppGreeting)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-navy-900 bg-white px-6 text-base font-bold text-navy-900 transition hover:bg-navy-50"
                    >
                        <MessageCircle className="size-5 text-green-700" />
                        Konsultasi WhatsApp
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
