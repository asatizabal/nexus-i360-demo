<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('regionals', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 10)->unique();
            $table->string('department')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('document_type', 5)->nullable()->after('name');
            $table->string('document_number', 20)->nullable()->after('document_type');
            $table->string('phone', 20)->nullable()->after('document_number');
            $table->foreignId('regional_id')->nullable()->after('phone')->constrained('regionals')->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('regional_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['regional_id']);
            $table->dropColumn(['document_type', 'document_number', 'phone', 'regional_id', 'is_active']);
        });
        Schema::dropIfExists('regionals');
    }
};
