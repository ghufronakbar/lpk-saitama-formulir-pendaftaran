import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { whatsAppGreeting } from '@/content/landing';
import PublicLayout from '@/layouts/public-layout';
import { formatPhone, whatsAppUrl } from '@/lib/phone';
import type { Contact } from '@/types';

type Props = { contact: Contact; legalName: string; updatedAt: string };

export default function Privacy({ contact, legalName, updatedAt }: Props) {
    const wa = whatsAppUrl(contact.whatsapp, whatsAppGreeting);

    return (
        <PublicLayout contact={contact}>
            <Head title="Kebijakan Privasi" />
            <article className="mx-auto max-w-3xl px-6 py-14 sm:px-10 sm:py-20">
                <p className="text-sm font-bold tracking-[0.2em] text-royal-600 uppercase dark:text-sun-400">
                    Kebijakan privasi
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-800 sm:text-4xl dark:text-white">
                    Bagaimana kami menjaga datamu
                </h1>
                <p className="mt-3 text-sm text-muted-foreground">
                    Terakhir diperbarui: {updatedAt}
                </p>
                <p className="mt-6 leading-relaxed text-muted-foreground">
                    Kebijakan ini menjelaskan data apa yang dikumpulkan saat
                    kamu mengisi formulir pendaftaran Program Reguler / IM Japan
                    di LPK Saitama, untuk apa data itu dipakai, dan apa hakmu,
                    sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan
                    Data Pribadi (UU PDP).
                </p>

                <Block title="1. Siapa kami">
                    <p>
                        Website ini dikelola oleh <strong>{legalName}</strong>{' '}
                        (LPK Saitama), {contact.address}. Kami adalah pengendali
                        data pribadi yang kamu kirim melalui formulir
                        pendaftaran online ini.
                    </p>
                </Block>

                <Block title="2. Data yang kami kumpulkan">
                    <ul>
                        <li>
                            <strong>Data pribadi &amp; keluarga:</strong> nama
                            lengkap, nomor HP/WhatsApp, email aktif, nama, nomor
                            telepon, dan pekerjaan orang tua/wali, tempat &amp;
                            tanggal lahir, alamat lengkap, status pernikahan,
                            jenis kelamin, agama, golongan darah, media sosial,
                            serta kontak darurat.
                        </li>
                        <li>
                            <strong>Data fisik &amp; riwayat kesehatan:</strong>{' '}
                            tinggi badan, berat badan, lingkar pinggang, kondisi
                            penglihatan, tangan dominan, kebiasaan merokok /
                            alkohol, serta 17 pertanyaan riwayat kesehatan dan
                            kesamaptaan fisik sesuai formulir resmi LPK Saitama.
                            Data kesehatan termasuk{' '}
                            <em>data pribadi spesifik</em> menurut UU PDP dan
                            kami perlakukan dengan perlindungan ketat.
                        </li>
                        <li>
                            <strong>
                                Pendidikan, minat &amp; pengalaman kerja:
                            </strong>{' '}
                            riwayat sekolah/jurusan, hobi, riwayat kunjungan ke
                            Jepang (jika ada), motivasi mengikuti program IM
                            Japan, dan pengalaman kerja.
                        </li>
                        <li>
                            <strong>Berkas unggahan:</strong> Pas Foto soft file
                            (background merah), KTP siswa, Kartu Keluarga (KK),
                            Akta Kelahiran, Ijazah SD sampai pendidikan
                            terakhir, KTP Orang Tua / Wali, dan Bukti Transfer
                            biaya pendaftaran.
                        </li>
                        <li>
                            <strong>Penyimpanan lokal sementara:</strong> draf
                            formulir disimpan sementara di{' '}
                            <code>localStorage</code> browser perangkatmu agar
                            isian tidak hilang saat halaman termuat ulang, lalu
                            otomatis dihapus setelah formulir berhasil dikirim.
                        </li>
                    </ul>
                </Block>

                <Block title="3. Untuk apa data dipakai">
                    <ul>
                        <li>
                            Memverifikasi pendaftaran, kelayakan awal fisik, dan
                            pembayaran biaya pendaftaran Program IM Japan.
                        </li>
                        <li>
                            Menghubungimu dan/atau orang tua/wali terkait proses
                            administrasi, Pra-MCU, dan jadwal pendidikan.
                        </li>
                        <li>
                            Menjaga keamanan layanan (termasuk pembatasan
                            pengiriman otomatis / anti-spam).
                        </li>
                    </ul>
                    <p>
                        Datamu <strong>tidak dijual</strong> dan tidak dipakai
                        untuk iklan. Pemrosesan data dilakukan berdasarkan{' '}
                        <strong>persetujuanmu</strong> saat mencentang Syarat
                        &amp; Ketentuan serta pernyataan kebenaran data.
                    </p>
                </Block>

                <Block title="4. Penyimpanan dan keamanan">
                    <ul>
                        <li>Seluruh komunikasi website dilindungi HTTPS.</li>
                        <li>
                            Pas Foto dan Bukti Transfer disimpan di direktori
                            privat server (di luar folder publik) dan hanya bisa
                            diakses oleh admin LPK Saitama yang berwenang.
                        </li>
                        <li>
                            Gambar yang diunggah diproses ulang untuk menghapus
                            metadata EXIF/lokasi perangkat sebelum disimpan.
                        </li>
                    </ul>
                </Block>

                <Block title="5. Hak-hakmu">
                    <p>Sesuai UU PDP, kamu berhak untuk:</p>
                    <ul>
                        <li>mengetahui dan meminta salinan datamu,</li>
                        <li>memperbaiki data yang kurang tepat,</li>
                        <li>meminta penghapusan data, dan</li>
                        <li>
                            menarik persetujuan pemrosesan data pendaftaran.
                        </li>
                    </ul>
                </Block>

                <Block title="6. Hubungi kami">
                    <p>
                        Pertanyaan atau permintaan terkait data pribadi dapat
                        disampaikan melalui:{' '}
                        <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-navy-700 underline underline-offset-4 dark:text-sun-400"
                        >
                            WhatsApp {formatPhone(contact.whatsapp)}
                        </a>
                        .
                    </p>
                </Block>
            </article>
        </PublicLayout>
    );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-10">
            <h2 className="text-xl font-bold text-navy-800 dark:text-white">
                {title}
            </h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground [&_li]:pl-1 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {children}
            </div>
        </section>
    );
}
