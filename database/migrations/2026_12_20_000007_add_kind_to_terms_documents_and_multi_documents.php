<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('terms_documents', function (Blueprint $table) {
            // Jenis dokumen template: 'terms' (Syarat & Ketentuan) atau 'statement' (Surat Pernyataan Siswa Baru).
            $table->string('kind', 30)->default('terms')->after('id')->index();
        });

        Schema::table('application_documents', function (Blueprint $table) {
            // Tambah index biasa dulu supaya FK application_id tetap terindeks saat unique dihapus di MySQL.
            $table->index(['application_id', 'type'], 'app_docs_app_type_idx');
            $table->dropUnique(['application_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::table('application_documents', function (Blueprint $table) {
            $table->unique(['application_id', 'type']);
            $table->dropIndex('app_docs_app_type_idx');
        });

        Schema::table('terms_documents', function (Blueprint $table) {
            $table->dropIndex(['kind']);
            $table->dropColumn('kind');
        });
    }
};
