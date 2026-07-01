<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Vincular usuarios IPS/PS a su prestador
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('provider_id')->nullable()->after('regional_id')->constrained('providers')->nullOnDelete();
        });

        // Facturas / Cartera de prestadores
        Schema::create('provider_invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number', 30)->unique();
            $table->foreignId('provider_id')->constrained('providers')->cascadeOnDelete();
            $table->string('concept');
            $table->date('service_period_start');
            $table->date('service_period_end');
            $table->decimal('amount', 15, 2);
            $table->string('status', 20)->default('pending')->comment('pending, approved, paid, rejected');
            $table->integer('services_count')->default(0);
            $table->date('due_date');
            $table->dateTime('paid_at')->nullable();
            $table->foreignId('payout_id')->nullable()->constrained('payouts')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('provider_invoices');

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['provider_id']);
            $table->dropColumn('provider_id');
        });
    }
};
