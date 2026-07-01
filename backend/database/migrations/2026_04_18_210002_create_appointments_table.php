<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->string('affiliate_id', 30)->index();
            $table->string('affiliate_name');
            $table->string('affiliate_document', 20)->nullable();
            $table->foreignId('provider_id')->nullable()->constrained('providers')->nullOnDelete();
            $table->string('type', 30)->default('consulta')->comment('consulta, control, procedimiento, laboratorio');
            $table->string('specialty', 80)->nullable();
            $table->timestamp('scheduled_at');
            $table->string('status', 20)->default('scheduled')->comment('scheduled, confirmed, completed, cancelled, no_show');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
