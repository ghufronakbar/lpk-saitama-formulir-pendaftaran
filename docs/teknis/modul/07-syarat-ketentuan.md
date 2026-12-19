# Modul 07 — Dokumen Template & Syarat Ketentuan (PDF Dinamis)

## Tujuan

Menampilkan dokumen resmi LPK Saitama dalam bentuk **preview file PDF dinamis** yang dapat diperbarui admin kapan saja beserta riwayat versinya:
1. **Syarat dan Ketentuan Siswa LPK Saitama (`TemplateKind::Terms`)** — tampil sebagai preview inline di `/syarat-dan-ketentuan` dan Langkah 4 formulir pendaftaran, wajib disetujui pendaftar (`applications.terms_document_id` mencatat versi aktif yang disetujui).
2. **Surat Pernyataan Siswa Baru (`TemplateKind::Statement`)** — tampil dengan pratinjau PDF & tombol unduh di `/syarat-dan-ketentuan`, Langkah 4 formulir, dan halaman konfirmasi sukses agar calon siswa dapat mencetak dan menandatanganinya bermaterai.

Selain itu, tersedia tautan ke folder Google Drive resmi LPK (`config('lpk.links.templates_drive')`) untuk dokumen pelengkap lainnya (Surat Izin Orang Tua, Surat Rekomendasi RT/RW, Surat Belum Pernah Magang, Contoh Foto Keluarga).

## Data Awal (Seed)

- `database/seeders/files/syarat-dan-ketentuan-lpk-saitama.pdf`
- `database/seeders/files/surat-pernyataan-siswa-baru.pdf`

Kedua file disalin ke disk privat `storage/app/private/terms/` dan diaktifkan oleh `Database\Seeders\TermsSeeder` secara idempoten.

## Route Publik & Admin

- Publik: `GET /syarat-dan-ketentuan`, `GET /syarat-dan-ketentuan/file`, `GET /dokumen/surat-pernyataan/file` (mendukung `?download=1`).
- Admin: `GET/POST /dashboard/syarat-ketentuan`, `PATCH /dashboard/syarat-ketentuan/{termsDocument}/aktifkan`, `DELETE /dashboard/syarat-ketentuan/{termsDocument}`, `GET /dashboard/syarat-ketentuan/{termsDocument}/file`.
