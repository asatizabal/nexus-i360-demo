<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('affiliate_id')->constrained('affiliates')->cascadeOnDelete();
            $table->unsignedBigInteger('case_manager_id')->nullable();
            $table->text('message');
            $table->enum('type', ['text', 'ai_response'])->default('text');
            $table->boolean('is_from_patient')->default(true);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['affiliate_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('patient_messages');
    }
};
