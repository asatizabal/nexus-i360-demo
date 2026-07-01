<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pqrds', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_number', 20)->unique();
            $table->string('type', 20)->comment('peticion, queja, reclamo, denuncia, sugerencia');
            $table->string('category', 50)->nullable();
            $table->string('affiliate_id', 30)->nullable()->index();
            $table->string('affiliate_name')->nullable();
            $table->string('affiliate_document', 20)->nullable();
            $table->string('affiliate_email')->nullable();
            $table->string('affiliate_phone', 20)->nullable();
            $table->string('subject');
            $table->text('description');
            $table->string('priority', 10)->default('media')->comment('baja, media, alta, critica');
            $table->string('status', 20)->default('open')->comment('open, in_progress, resolved, closed, escalated');
            $table->foreignId('regional_id')->nullable()->constrained('regionals')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->text('resolution')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamp('due_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pqrds');
    }
};
