<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('providers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('nit', 20)->unique();
            $table->string('bre_b_key')->nullable();
            $table->string('bre_b_type', 20)->nullable()->comment('celular, cedula, nit, clave_alfanumerica');
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 20)->nullable();
            $table->foreignId('regional_id')->nullable()->constrained('regionals')->nullOnDelete();
            $table->boolean('is_active')->default(true);
            $table->boolean('kyc_verified')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('providers');
    }
};
