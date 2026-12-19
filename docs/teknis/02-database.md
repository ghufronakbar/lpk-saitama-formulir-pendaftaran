# Skema Database

Database menggunakan MySQL 8 (lokal Docker, `lpk_formulir_pendaftaran`) dan MariaDB/MySQL di cPanel production dengan charset `utf8mb4_unicode_ci`.

## Tabel Inti

### 1. `users`
Hanya berisi akun **admin** (`role = 'admin'`). Peserta tidak memiliki akun.
- `id`, `name`, `email` (unique), `phone` (nullable, unique, format `08…`), `role` (default `'admin'`), `password`, `remember_token`, `timestamps`.

### 2. `batches`
Angkatan pendaftaran yang diatur admin:
- `id`, `name` (unique, mis. `"Angkatan 45"`), `period_label` (nullable), `description` (nullable), `is_open` (boolean, index), `sort_order`.

### 3. `applications`
Satu baris mewakili satu formulir pendaftaran Program Reguler / IM Japan yang sudah dikirim.
- Identifikasi & Status:
  - `id` (PK), `ulid` (unique — route key & sumber nomor pendaftaran `IMJ-XXXXXXXX`), `batch_id` (FK nullable → `batches.id`, `nullOnDelete`)
  - `status` (`submitted`, `in_review`, `accepted`, `rejected`), `submitted_at`, `status_changed_at`
- Identitas & Orang Tua:
  - `full_name`, `phone`, `email`, `parent_name`, `parent_phone`, `parent_occupation`
  - `birth_place`, `birth_date`
  - `province_code`, `city_code`, `district_code`, `village_code`, `address`
  - `is_married`, `gender` (`L`/`P`), `religion`, `blood_type` (nullable), `social_media` (nullable)
- Kondisi Fisik & Kebiasaan:
  - `vision_status`, `dominant_hand`, `height_cm`, `weight_kg`, `waist_cm`, `drinks_alcohol`, `smokes`
  - 17 pasang kolom riwayat kesehatan (`boolean` + `string(500) nullable` keterangan):
    `has_surgery`, `has_fracture`, `has_sprain_dislocation`, `has_lump_keloid`, `has_scar`, `has_contagious_disease`, `has_serious_illness`, `has_birthmark`, `has_internal_organ_disorder`, `has_limb_disorder`, `has_physical_disability`, `has_cavities`, `has_eye_problem`, `has_dentures`, `has_tattoo`, `has_piercing`, `takes_routine_medication`.
- Riwayat Pendidikan, Minat, Pengalaman Kerja & Kontak Darurat:
  - `educations` (JSON array: `start_period`, `end_period`, `school_name`)
  - `hobbies`, `japan_visit_history` (nullable), `motivation`
  - `work_experiences` (JSON array nullable: `start_period`, `end_period`, `detail`)
  - `emergency_contacts` (JSON array: `name`, `relation`, `age`, `phone`)
- Persetujuan:
  - `terms_document_id` (FK nullable → `terms_documents.id`, `nullOnDelete`)
  - `terms_accepted_at`, `declaration_accepted_at`

### 4. `application_documents`
Menyimpan metadata berkas wajib milik tiap `application` (indeks biasa pada `(application_id, type)` agar `ijazah` mendukung 1–5 file):
- `type`: `photo`, `ktp`, `kk`, `akta`, `ijazah`, `parent_ktp`, atau `payment_proof`.
- `path` (relatif di disk `local`: `berkas/{ulid}/{type}-{ulid}.{ext}`), `original_name`, `mime`, `size_bytes`.

### 4. `application_status_logs`
Jejak audit setiap perubahan status verifikasi:
- `application_id` (FK cascade), `from_status`, `to_status`, `changed_by` (FK nullable → `users.id`), `note`, `created_at`.

### 5. `payment_settings` & `payment_accounts`
Kontak & rekening pembayaran dinamis:
- `payment_settings` (1 baris): `registration_fee`, `payment_instructions`, `whatsapp_number`, `whatsapp_name`, `whatsapp_message_template`, `updated_by`.
- `payment_accounts` (banyak baris): `bank_name`, `account_number`, `account_holder`, `notes`, `is_active`, `sort_order`.

### 7. `terms_documents`
Dokumen PDF resmi dinamis beserta riwayat versi:
- `kind` (`terms` = Syarat & Ketentuan Siswa, `statement` = Surat Pernyataan Siswa Baru), `title`, `version_label`, `path` (`terms/{ulid}.pdf`), `original_name`, `mime`, `size_bytes`, `is_active`, `uploaded_by`.

### 7. Tabel Wilayah Laravolt Indonesia
- `indonesia_provinces`, `indonesia_cities`, `indonesia_districts`, `indonesia_villages` — diisi oleh `Laravolt\Indonesia\Seeds\DatabaseSeeder`.

## Transisi Status Pendaftaran

```
submitted (Menunggu Verifikasi)
  ├──► in_review (Sedang Diproses) ──► accepted (Diterima)
  │                                └──► rejected (Tidak Lolos)
  ├──► accepted (Diterima)
  └──► rejected (Tidak Lolos)

accepted / rejected ──► in_review (koreksi oleh admin)
```
