# Modul 08 — Angkatan Pendaftaran Dinamis

## Tujuan

Memungkinkan admin LPK Saitama mengatur angkatan mana saja yang sedang dibuka untuk pendaftaran (mis. *Angkatan 45 · Masuk Februari 2027*), sehingga setiap pendaftar tercatat rapi sesuai angkatan pilihannya dan dapat difilter maupun diekspor per angkatan.

## Perilaku di Formulir Peserta (`/daftar`)

- **0 angkatan terbuka:** Formulir tidak ditampilkan; pengunjung melihat pemberitahuan bahwa pendaftaran angkatan sedang ditutup beserta tombol WhatsApp Admin. `POST /daftar` menolak pengiriman karena `batch_id` wajib berstatus `is_open = true`.
- **Tepat 1 angkatan terbuka:** Angkatan tersebut otomatis terpilih dan tampil sebagai kartu informasi di Langkah 1 formulir.
- **Lebih dari 1 angkatan terbuka:** Peserta memilih salah satu angkatan melalui kartu radio di bagian paling atas Langkah 1.

## Pengelolaan di Dashboard Admin (`/dashboard/angkatan`)

- Tambah angkatan baru (nama unik, periode/jadwal masuk opsional, keterangan singkat, urutan tampil, dan status buka/tutup).
- Edit detail angkatan dan toggle cepat **Buka / Tutup Pendaftaran**.
- Menampilkan jumlah pendaftar per angkatan dengan tautan langsung ke `/dashboard/pendaftar?batch={id}`.
- Angkatan yang sudah memiliki pendaftar **tidak dapat dihapus** (hanya dapat ditutup) agar riwayat data pendaftar tetap utuh.

## File Terkait

- Migrasi & Model: `database/migrations/2026_12_20_000006_create_batches_table.php`, `app/Models/Batch.php`
- Seeder & Presenter: `database/seeders/BatchSeeder.php`, `app/Presenters/BatchPresenter.php`
- Controller & Request: `app/Http/Controllers/Admin/BatchController.php`, `app/Http/Requests/Admin/BatchRequest.php`
- Halaman Admin: `resources/js/pages/admin/batches/index.tsx`
