<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();

            // Status verifikasi admin (App\Enums\ApplicationStatus).
            $table->string('status', 20)->default('submitted')->index();
            $table->timestamp('submitted_at')->index();
            $table->timestamp('status_changed_at')->nullable();

            // ── Halaman 1: Identitas Pribadi & Orang Tua ──
            $table->string('full_name', 120);
            $table->string('phone', 20)->index();
            $table->string('email', 160)->index();
            $table->string('parent_name', 120);
            $table->string('parent_phone', 20);
            $table->string('parent_occupation', 120);
            $table->string('birth_place', 100);
            $table->date('birth_date');

            // Alamat terstruktur (kode Laravolt Indonesia) + detail jalan/RT/RW.
            $table->char('province_code', 2)->nullable()->index();
            $table->char('city_code', 4)->nullable()->index();
            $table->char('district_code', 7)->nullable();
            $table->char('village_code', 10)->nullable();
            $table->string('address', 300);

            $table->boolean('is_married')->default(false);
            $table->string('gender', 10)->index();
            $table->string('religion', 30);
            $table->string('blood_type', 5)->nullable();
            $table->string('social_media', 160)->nullable();

            // ── Halaman 1-2: Fisik, Kebiasaan & Riwayat Kesehatan ──
            $table->string('vision_status', 20);
            $table->string('dominant_hand', 10);
            $table->unsignedSmallInteger('height_cm');
            $table->decimal('weight_kg', 4, 1);
            $table->unsignedSmallInteger('waist_cm');
            $table->boolean('drinks_alcohol')->default(false);
            $table->boolean('smokes')->default(false);

            // 17 pertanyaan riwayat kesehatan & fisik (Ya/Tidak + keterangan wajib jika Ya).
            $table->boolean('has_surgery')->default(false);
            $table->string('surgery_note', 500)->nullable();

            $table->boolean('has_fracture')->default(false);
            $table->string('fracture_note', 500)->nullable();

            $table->boolean('has_sprain_dislocation')->default(false);
            $table->string('sprain_dislocation_note', 500)->nullable();

            $table->boolean('has_lump_keloid')->default(false);
            $table->string('lump_keloid_note', 500)->nullable();

            $table->boolean('has_scar')->default(false);
            $table->string('scar_note', 500)->nullable();

            $table->boolean('has_contagious_disease')->default(false);
            $table->string('contagious_disease_note', 500)->nullable();

            $table->boolean('has_serious_illness')->default(false);
            $table->string('serious_illness_note', 500)->nullable();

            $table->boolean('has_birthmark')->default(false);
            $table->string('birthmark_note', 500)->nullable();

            $table->boolean('has_internal_organ_disorder')->default(false);
            $table->string('internal_organ_disorder_note', 500)->nullable();

            $table->boolean('has_limb_disorder')->default(false);
            $table->string('limb_disorder_note', 500)->nullable();

            $table->boolean('has_physical_disability')->default(false);
            $table->string('physical_disability_note', 500)->nullable();

            $table->boolean('has_cavities')->default(false);
            $table->string('cavities_note', 500)->nullable();

            $table->boolean('has_eye_problem')->default(false);
            $table->string('eye_problem_note', 500)->nullable();

            $table->boolean('has_dentures')->default(false);
            $table->string('dentures_note', 500)->nullable();

            $table->boolean('has_tattoo')->default(false);
            $table->string('tattoo_note', 500)->nullable();

            $table->boolean('has_piercing')->default(false);
            $table->string('piercing_note', 500)->nullable();

            $table->boolean('takes_routine_medication')->default(false);
            $table->string('routine_medication_note', 500)->nullable();

            // ── Halaman 2: Riwayat Pendidikan, Minat & Bakat, Pengalaman Kerja, Kontak Darurat ──
            $table->json('educations');
            $table->string('hobbies', 255);
            $table->string('japan_visit_history', 255)->nullable();
            $table->text('motivation');
            $table->json('work_experiences')->nullable();
            $table->json('emergency_contacts');

            // Persetujuan S&K (dinamis) dan pernyataan kebenaran data.
            $table->foreignId('terms_document_id')->nullable()->constrained('terms_documents')->nullOnDelete();
            $table->timestamp('terms_accepted_at');
            $table->timestamp('declaration_accepted_at');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
