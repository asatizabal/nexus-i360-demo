<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('case_records', function (Blueprint $table) {
            $table->id();
            $table->string('case_number', 20)->unique();
            $table->string('affiliate_id', 30)->index();
            $table->string('affiliate_name');
            $table->string('affiliate_document', 20)->nullable();
            $table->string('type', 30)->default('general')->comment('general, medicamento, continuidad, acceso, urgencia');
            $table->string('priority', 10)->default('media')->comment('baja, media, alta, critica');
            $table->string('status', 20)->default('open')->comment('open, in_progress, escalated, resolved, closed');
            $table->text('description');
            $table->foreignId('regional_id')->nullable()->constrained('regionals')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('escalated_to')->nullable()->constrained('users')->nullOnDelete();
            $table->text('escalation_reason')->nullable();
            $table->text('resolution')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('case_follow_ups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('case_record_id')->constrained('case_records')->cascadeOnDelete();
            $table->text('note');
            $table->string('action_taken')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('case_follow_ups');
        Schema::dropIfExists('case_records');
    }
};
