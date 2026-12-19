import type { LucideIcon } from 'lucide-react';
import {
    Award,
    Banknote,
    BookOpenText,
    BriefcaseBusiness,
    Cake,
    ClipboardCheck,
    CreditCard,
    Dumbbell,
    FileCheck2,
    FileUp,
    Glasses,
    GraduationCap,
    HeartHandshake,
    Languages,
    MessageSquareText,
    Plane,
    Repeat,
    Rocket,
    Ruler,
    ShieldCheck,
    Smile,
    Sparkles,
    Users,
    Wallet,
    Weight,
} from 'lucide-react';

export type NavSection = { id: string; label: string; longLabel: string };

export const navSections: NavSection[] = [
    { id: 'penghargaan', label: 'Prestasi', longLabel: 'Penghargaan No. 1' },
    { id: 'benefit', label: 'Benefit', longLabel: 'Benefit IM Japan' },
    { id: 'fasilitas', label: 'Fasilitas', longLabel: 'Fasilitas & Biaya' },
    { id: 'persyaratan', label: 'Syarat', longLabel: 'Persyaratan Peserta' },
    { id: 'alur', label: 'Alur', longLabel: 'Alur Pendaftaran' },
    { id: 'alumni', label: 'Alumni', longLabel: 'Testimoni Alumni' },
    { id: 'faq', label: 'FAQ', longLabel: 'Pertanyaan Umum' },
];

export type ImJapanBenefit = {
    icon: LucideIcon;
    badge: string;
    title: string;
    highlight: string;
    body: string;
    featured?: boolean;
};

/**
 * Benefit resmi Program IM Japan (referensi spesialisimjapan.ptsaitama.com).
 */
export const imJapanBenefits: ImJapanBenefit[] = [
    {
        icon: Banknote,
        badge: 'Daya Tarik Utama',
        title: 'Peluang Penghasilan 2 Digit',
        highlight: 'Setiap Bulan di Jepang',
        body: 'Kesempatan bekerja dan magang resmi di perusahaan Jepang dengan penghasilan kompetitif sesuai bidang, jam kerja, lembur, dan ketentuan resmi.',
        featured: true,
    },
    {
        icon: Wallet,
        badge: 'Sebelum Berangkat',
        title: 'Uang Saku ¥100.000',
        highlight: 'Bekal awal keberangkatan',
        body: 'Diberikan sebelum peserta berangkat ke Jepang mengikuti tahapan dan ketentuan resmi program IM Japan.',
    },
    {
        icon: Sparkles,
        badge: 'Bulan Pertama di Jepang',
        title: 'Uang Saku ¥80.000',
        highlight: 'Masa Training Center',
        body: 'Uang saku selama satu bulan orientasi di Training Center Jepang sebelum masuk perusahaan penempatan.',
    },
    {
        icon: Plane,
        badge: 'Perjalanan',
        title: 'Tiket Pesawat PP',
        highlight: 'Indonesia–Jepang ditanggung',
        body: 'Tiket penerbangan pulang-pergi Indonesia–Jepang ditanggung sesuai ketentuan resmi program IM Japan.',
    },
    {
        icon: Rocket,
        badge: 'Bekal Pulang',
        title: 'DUM ¥500.000–¥900.000',
        highlight: 'Dana Usaha Mandiri',
        body: 'Tambahan modal usaha setelah menyelesaikan masa program untuk membangun langkah mandiri di Indonesia.',
    },
    {
        icon: BriefcaseBusiness,
        badge: 'Pengembalian Pensiun',
        title: 'Nenkin ±Rp 20–40 Juta',
        highlight: 'Dana pensiun dikembalikan',
        body: 'Nilai pengembalian menyesuaikan masa kerja, iuran, kurs, dan proses pengajuan resmi setelah kepulangan.',
    },
    {
        icon: ShieldCheck,
        badge: 'Perlindungan Penuh',
        title: 'Asuransi & Sertifikat',
        highlight: 'Resmi Kemnaker–IM Japan',
        body: 'Transportasi asrama ke perusahaan, asuransi kesehatan & kecelakaan kerja, tunjangan pensiun, dan sertifikat resmi IM Japan.',
    },
];

export type TrainingPillar = {
    icon: LucideIcon;
    kanji: string;
    title: string;
    body: string;
};

/** 6 pilar kurikulum pembinaan di LPK Saitama (referensi + PDF S&K). */
export const trainingPillars: TrainingPillar[] = [
    {
        icon: Languages,
        kanji: 'あ',
        title: 'Bahasa Jepang hingga N4',
        body: 'Belajar dari nol secara terstruktur untuk kebutuhan tes seleksi dan komunikasi kerja sehari-hari di Jepang.',
    },
    {
        icon: BookOpenText,
        kanji: '数',
        title: 'Matematika & Ketelitian',
        body: 'Latihan intensif pola soal, kecepatan berhitung, dan ketelitian menghadapi tes tulis sistem gugur IM Japan.',
    },
    {
        icon: Dumbbell,
        kanji: '力',
        title: 'Fisik & Kesamaptaan',
        body: 'Pembinaan lari, push-up, sit-up, dan daya tahan tubuh secara bertahap agar siap menghadapi tes fisik.',
    },
    {
        icon: HeartHandshake,
        kanji: '心',
        title: 'Mental, FMD & Disiplin',
        body: 'Membangun etos kerja Jepang (3S, 5R+1W), ketepatan waktu, tanggung jawab, dan kedisiplinan harian.',
    },
    {
        icon: MessageSquareText,
        kanji: '話',
        title: 'Simulasi Wawancara',
        body: 'Latihan menjawab dengan runtut, jujur, sopan, dan percaya diri di hadapan pewawancara resmi.',
    },
    {
        icon: FileCheck2,
        kanji: '書',
        title: 'Dokumen & Pra-MCU',
        body: 'Pendampingan penyiapan administrasi, koordinasi BLK bagi non-teknik, serta arahan Pra-MCU hingga MCU resmi.',
    },
];

export type StudentRight = {
    icon: LucideIcon;
    title: string;
    body: string;
    highlight?: boolean;
};

/** Hak siswa LPK Saitama (berdasarkan PDF Syarat & Ketentuan halaman 4). */
export const studentRights: StudentRight[] = [
    {
        icon: Repeat,
        title: 'Gratis Mengulang Hingga Lolos',
        body: 'Garansi mengulang pendidikan di LPK Saitama tanpa biaya tambahan sampai lolos seleksi rekrutmen IM Japan.',
        highlight: true,
    },
    {
        icon: BookOpenText,
        title: 'Modul & Seragam Lengkap',
        body: 'Termasuk buku/modul pembelajaran lengkap, jaket, jersey pelatihan, dan fasilitas penunjang kelas.',
    },
    {
        icon: Users,
        title: 'Pendampingan Seleksi & Pemantapan',
        body: 'Didampingi langsung saat seleksi IM Japan serta kelas pemantapan bahasa menjelang tes resmi.',
    },
    {
        icon: Award,
        title: 'Laporan ke Orang Tua & Kewirausahaan',
        body: 'Laporan perkembangan siswa rutin setiap bulan kepada orang tua serta pelatihan kewirausahaan purna-magang.',
    },
];

/** Persyaratan program IM Japan sesuai PDF Syarat & Ketentuan halaman 1-2. */
export const educationRequirement = 'Minimal Lulusan SMA / SMK / MA / Paket C';

export type PhysicalRequirement = {
    icon: LucideIcon;
    label: string;
} & ({ male: string; female: string } | { both: string });

export const physicalRequirements: PhysicalRequirement[] = [
    {
        icon: Cake,
        label: 'Usia',
        male: '18 – 25 tahun',
        female: '18,5 – 25 tahun',
    },
    {
        icon: Ruler,
        label: 'Tinggi badan',
        male: 'Minimal 160 cm',
        female: 'Minimal 152 cm',
    },
    {
        icon: Weight,
        label: 'Berat badan',
        male: 'Minimal 50 kg',
        female: 'Minimal 40 kg',
    },
    {
        icon: Glasses,
        label: 'Penglihatan',
        both: 'Tidak minus (toleransi hanya minus 0,25), tidak silinder, dan bebas buta warna total maupun parsial',
    },
    {
        icon: ShieldCheck,
        label: 'Tato & tindik',
        male: 'Tidak bertato dan tidak bertindik / bekas tindik',
        female: 'Tidak bertato; maksimal 1 tindik per telinga bagi perempuan',
    },
    {
        icon: Smile,
        label: 'Kesehatan gigi',
        both: 'Gigi depan tidak boleh ompong/berlubang; geraham maksimal 2 ompong/berlubang dan tidak bersebelahan',
    },
    {
        icon: GraduationCap,
        label: 'Kesehatan & fisik',
        both: 'Tidak memiliki penyakit menular, kelainan fisik berat, atau riwayat operasi besar; lulus Pra-MCU & MCU IM Japan',
    },
];

/** Alur pendaftaran online tanpa akun (4 langkah). */
export const registrationSteps = [
    {
        icon: ClipboardCheck,
        title: 'Isi Formulir Online',
        body: 'Lengkapi data pribadi, riwayat kesehatan, pendidikan, minat, dan kontak darurat langsung tanpa perlu membuat akun.',
    },
    {
        icon: FileCheck2,
        title: 'Baca Syarat & Ketentuan',
        body: 'Pelajari dokumen resmi Syarat & Ketentuan Siswa LPK Saitama langsung dari preview PDF di dalam formulir.',
    },
    {
        icon: CreditCard,
        title: 'Transfer Biaya Pendaftaran',
        body: 'Lakukan pembayaran ke rekening resmi LPK Saitama yang tampil di formulir dan simpan bukti transfernya.',
    },
    {
        icon: FileUp,
        title: 'Upload Berkas & Kirim',
        body: 'Unggah Pas Foto background merah, KTP, KK, Akta, Ijazah SD–terakhir, KTP Ortu, dan Bukti Transfer, lalu kirim untuk verifikasi admin.',
    },
];

/** Tahapan perjalanan menuju Jepang setelah pendidikan ±4 bulan (PDF S&K hal 7-8). */
export const imJapanStages = [
    'Pendidikan intensif di LPK Saitama (±4 bulan) & Pra-MCU',
    'Seleksi Rekrutmen IM Japan sistem gugur (Matematika, Kesamaptaan, Fisik, Wawancara)',
    'MCU Resmi IM Japan, Tes Bahasa Jepang & Pembuatan Paspor',
    'PELATDA (Tahap 1) & PELATNAS (Tahap 2 di Cevest Bekasi) + Kontrak Kerja & Visa',
    'Terbang ke Jepang, 1 bulan Training Center, lalu bekerja di perusahaan Jepang',
];

export const testimonials = [
    {
        quote: 'Setelah belajar di LPK Saitama, saya menjadi lebih siap untuk menjalani proses seleksi dan kerja ke Jepang.',
        name: 'Defri Iryanto',
        origin: 'Temanggung',
    },
    {
        quote: 'Pembelajaran di LPK Saitama menyenangkan dan mudah dimengerti. Semoga selalu amanah dan terus berkembang.',
        name: 'Anisa Indah Kurnia',
        origin: 'Magelang',
    },
    {
        quote: 'Materi pembelajaran mudah dipahami dan sangat membantu saya saat pelatihan maupun ketika sudah berada di Jepang.',
        name: 'Nurochman',
        origin: 'Magelang',
    },
    {
        quote: 'Proses belajar membantu saya memahami bahasa Jepang dan mempermudah komunikasi ketika bekerja di perusahaan.',
        name: 'Ahmad Dwi Santoso',
        origin: 'Magelang',
    },
    {
        quote: 'LPK Saitama menjadi tempat terbaik bagi saya untuk mempersiapkan diri sebagai calon pemagang resmi ke Jepang.',
        name: 'Annas Rifanny',
        origin: 'Magelang',
    },
    {
        quote: 'LPK Saitama sangat membantu saya dalam menjalani seluruh tahapan persiapan kerja ke Jepang.',
        name: 'Eva Kurniawati',
        origin: 'Magelang',
    },
];

export const aboutStats = (since: number) => [
    { value: 'No. 1', label: 'LPK Mitra IM Japan & Kemnaker RI (2026)' },
    { value: String(since), label: 'Berdiri di Magelang' },
    { value: 'Gratis', label: 'Mengulang kelas hingga lolos seleksi' },
    { value: '±4 Bln', label: 'Masa pendidikan intensif setara N4' },
];

export const faqs: { q: string; a: string }[] = [
    {
        q: 'Apakah saya harus membuat akun atau login dulu untuk mendaftar?',
        a: 'Tidak perlu. Kamu bisa langsung membuka halaman Formulir Pendaftaran, mengisi seluruh data, membaca Syarat & Ketentuan, lalu mengunggah Pas Foto dan Bukti Transfer. Isianmu tersimpan otomatis di browser perangkat ini sehingga tidak hilang bila halaman termuat ulang.',
    },
    {
        q: 'Siapa saja yang bisa mengikuti Program Reguler / IM Japan?',
        a: 'Minimal lulusan SMA/SMK/MA/Paket C. Laki-laki berusia 18–25 tahun (tinggi min. 160 cm, berat min. 50 kg) dan Perempuan berusia 18,5–25 tahun (tinggi min. 152 cm, berat min. 40 kg), serta memenuhi standar kesehatan dan kesamaptaan fisik IM Japan.',
    },
    {
        q: 'Saya lulusan non-teknik (SMA/IPS/dll). Apakah tetap bisa ikut IM Japan?',
        a: 'Bisa. Untuk jurusan non-teknik wajib mengikuti pelatihan teknik di BLK (Balai Latihan Kerja) sebelum seleksi. LPK Saitama memiliki kerja sama resmi (MoU) dengan BLK Kota Magelang (BLK Maarif) untuk membantu pendataan siswa, atau kamu boleh memilih BLK mandiri.',
    },
    {
        q: 'Berapa rincian biaya pendaftaran dan biaya pendidikan di LPK Saitama?',
        a: 'Biaya pendaftaran dibayarkan saat registrasi sesuai nominal resmi pada bagian Pembayaran. Biaya pendidikan paket lengkap sebesar Rp 9.000.000,- yang dapat dicicil 2 kali (DP Rp 4.500.000,- dan pelunasan bulan kedua Rp 4.500.000,-). Tersedia pula asrama khusus laki-laki (opsional) Rp 400.000,-/4 bulan.',
    },
    {
        q: 'Bagaimana jika saya belum lolos seleksi IM Japan pada percobaan pertama?',
        a: 'Siswa LPK Saitama mendapatkan hak gratis mengulang pendidikan hingga lolos seleksi rekrutmen IM Japan tanpa biaya tambahan (selama memenuhi syarat usia, fisik, dan ketentuan tata tertib lembaga).',
    },
    {
        q: 'Berkas apa saja yang perlu diunggah saat mengisi formulir online dan dibawa saat daftar ulang?',
        a: 'Di formulir online kamu wajib mengunggah 7 berkas: Pas Foto soft file (background merah), KTP siswa, KK, Akta Kelahiran, Ijazah SD sampai pendidikan terakhir (bisa hingga 5 foto/PDF), KTP Orang Tua/Wali, dan Bukti Transfer biaya pendaftaran. Saat daftar ulang di kantor LPK, siapkan fotokopi berkas tersebut, pas foto cetak 3×4 (3 lembar) dan 2×3 (3 lembar) background merah, serta cetak & tandatangani bermaterai template Surat Pernyataan Siswa Baru dan Syarat & Ketentuan LPK Saitama.',
    },
    {
        q: 'Apakah jadwal belajar bisa diikuti dari dasar walaupun belum bisa bahasa Jepang?',
        a: 'Sangat bisa. Kurikulum dimulai dari nol (Hiragana, Katakana, hingga setara N4), ditambah matematika, fisik, wawancara, dan pembinaan disiplin. Pembelajaran berlangsung 5 hari/minggu (Selasa–Sabtu, Minggu & Senin libur).',
    },
    {
        q: 'Ke mana saya harus transfer dan bagaimana cara konfirmasinya?',
        a: 'Transfer hanya ke rekening resmi yang tampil pada formulir pendaftaran. Setelah formulir terkirim, kamu akan mendapatkan Nomor Pendaftaran dan tombol langsung untuk konfirmasi ke Admin Pembayaran via WhatsApp.',
    },
];

export const whatsAppGreeting =
    'Halo Admin LPK Saitama, saya ingin bertanya tentang pendaftaran Program Reguler / IM Japan.';
