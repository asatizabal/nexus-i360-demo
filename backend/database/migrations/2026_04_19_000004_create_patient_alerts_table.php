<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('affiliate_id')->constrained('affiliates')->cascadeOnDelete();
            $table->enum('type', ['medicamento', 'cita', 'vencimiento', 'riesgo', 'autorizacion', 'general']);
            $table->string('title');
            $table->text('message');
            $table->enum('priority', ['info', 'warning', 'critical'])->default('info');
            $table->boolean('is_read')->default(false);
            $table->string('related_model_type')->nullable();
            $table->unsignedBigInteger('related_model_id')->nullable();
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamps();

            $table->index(['affiliate_id', 'is_read']);
            $table->index(['affiliate_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('patient_alerts');
    }
};
