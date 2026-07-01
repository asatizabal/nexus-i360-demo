<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payouts', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 64)->unique();
            $table->string('helppiu_payout_id')->nullable()->index();
            $table->foreignId('provider_id')->constrained('providers');
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('COP');
            $table->string('status', 20)->default('pending')->comment('pending, approved, declined, processing');
            $table->string('bre_b_key')->nullable();
            $table->string('description')->nullable();
            $table->json('helppiu_response')->nullable();
            $table->timestamp('webhook_received_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payouts');
    }
};
