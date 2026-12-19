<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_settings', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('registration_fee')->default(250000);
            $table->text('payment_instructions')->nullable();
            $table->string('whatsapp_number', 20);
            $table->string('whatsapp_name', 120)->default('Admin LPK Saitama');
            $table->text('whatsapp_message_template')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('payment_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('bank_name', 80);
            $table->string('account_number', 60);
            $table->string('account_holder', 120);
            $table->string('notes', 200)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_accounts');
        Schema::dropIfExists('payment_settings');
    }
};
