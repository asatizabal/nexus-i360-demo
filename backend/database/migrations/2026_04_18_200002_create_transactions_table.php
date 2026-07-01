<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 64)->unique();
            $table->string('helppiu_session_id')->nullable()->index();
            $table->string('type', 20)->default('payin')->comment('payin, copago, medicamento');
            $table->string('status', 20)->default('pending')->comment('pending, approved, declined, expired');
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('COP');
            $table->string('description')->nullable();
            $table->string('affiliate_id', 30)->nullable()->index();
            $table->string('authorization_number', 30)->nullable();
            $table->string('payment_method', 30)->nullable();
            $table->json('helppiu_response')->nullable();
            $table->timestamp('webhook_received_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
