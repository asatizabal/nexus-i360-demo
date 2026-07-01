<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_wallets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('affiliate_id')->unique()->constrained('affiliates')->cascadeOnDelete();
            $table->decimal('balance_total', 15, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('wallet_authorizations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wallet_id')->constrained('patient_wallets')->cascadeOnDelete();
            $table->foreignId('authorization_id')->constrained('authorizations')->cascadeOnDelete();
            $table->enum('service_type', ['medicamento', 'procedimiento', 'consulta', 'cita', 'laboratorio', 'hospitalizacion']);
            $table->decimal('amount_authorized', 15, 2);
            $table->decimal('amount_used', 15, 2)->default(0);
            $table->enum('status', ['active', 'used', 'expired', 'cancelled'])->default('active');
            $table->uuid('qr_token')->unique();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('used_at')->nullable();
            $table->foreignId('provider_id')->nullable()->constrained('providers')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wallet_authorization_id')->constrained('wallet_authorizations')->cascadeOnDelete();
            $table->enum('type', ['credit', 'debit']);
            $table->decimal('amount', 15, 2);
            $table->string('description');
            $table->foreignId('provider_id')->nullable()->constrained('providers')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_transactions');
        Schema::dropIfExists('wallet_authorizations');
        Schema::dropIfExists('patient_wallets');
    }
};
