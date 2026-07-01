<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('authorizations', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->string('affiliate_id', 30)->index();
            $table->string('affiliate_name');
            $table->string('affiliate_document', 20)->nullable();
            $table->string('type', 30)->default('consulta')->comment('consulta, procedimiento, hospitalizacion, medicamento, laboratorio');
            $table->text('service_description');
            $table->string('diagnosis_code', 20)->nullable();
            $table->string('diagnosis_description')->nullable();
            $table->foreignId('provider_id')->nullable()->constrained('providers')->nullOnDelete();
            $table->string('status', 20)->default('pending')->comment('pending, approved, denied, expired, cancelled');
            $table->timestamp('authorized_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('dispensations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('authorization_id')->nullable()->constrained('authorizations')->nullOnDelete();
            $table->string('affiliate_id', 30)->index();
            $table->string('medication_name');
            $table->string('medication_code', 30)->nullable();
            $table->integer('quantity')->default(1);
            $table->foreignId('provider_id')->nullable()->constrained('providers')->nullOnDelete();
            $table->string('status', 20)->default('pending')->comment('pending, dispensed, cancelled');
            $table->timestamp('dispensed_at')->nullable();
            $table->foreignId('transaction_id')->nullable()->constrained('transactions')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dispensations');
        Schema::dropIfExists('authorizations');
    }
};
