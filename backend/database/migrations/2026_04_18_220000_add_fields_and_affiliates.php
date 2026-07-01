<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Agregar campos faltantes a providers
        Schema::table('providers', function (Blueprint $table) {
            $table->string('type', 50)->nullable()->after('nit')->comment('hospital, clinica, laboratorio, centro_medico, ips_basica');
            $table->string('city', 100)->nullable()->after('type');
            $table->string('bank_name', 100)->nullable()->after('contact_phone');
            $table->string('bank_account_number', 50)->nullable()->after('bank_name');
        });

        // Agregar campos de afiliado a transactions
        Schema::table('transactions', function (Blueprint $table) {
            $table->string('affiliate_name')->nullable()->after('affiliate_id');
            $table->string('affiliate_document', 30)->nullable()->after('affiliate_name');
        });

        // Crear tabla de afiliados
        Schema::create('affiliates', function (Blueprint $table) {
            $table->id();
            $table->string('document_type', 5)->default('CC')->comment('CC, TI, CE, PA, RC');
            $table->string('document_number', 20)->unique();
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->date('birth_date')->nullable();
            $table->string('gender', 1)->nullable()->comment('M, F');
            $table->string('phone', 20)->nullable();
            $table->string('email')->nullable();
            $table->string('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('eps_regime', 20)->default('contributivo')->comment('contributivo, subsidiado');
            $table->string('category', 5)->nullable()->comment('A, B, C');
            $table->foreignId('regional_id')->nullable()->constrained('regionals')->nullOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('affiliates');

        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn(['affiliate_name', 'affiliate_document']);
        });

        Schema::table('providers', function (Blueprint $table) {
            $table->dropColumn(['type', 'city', 'bank_name', 'bank_account_number']);
        });
    }
};
