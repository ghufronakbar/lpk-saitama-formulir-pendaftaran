<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('terms_documents', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('version_label', 40)->nullable();
            $table->string('path', 255);
            $table->string('original_name', 255);
            $table->string('mime', 60)->default('application/pdf');
            $table->unsignedInteger('size_bytes');
            $table->boolean('is_active')->default(false)->index();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('terms_documents');
    }
};
