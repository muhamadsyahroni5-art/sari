<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digitization_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('digitization_id')->constrained('digitizations')->cascadeOnDelete();
            $table->string('nomor_berita_acara')->unique();
            $table->string('file_path');
            $table->string('file_hash');
            $table->string('qr_token')->unique();
            $table->unsignedBigInteger('signed_by')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->timestamps();

            $table->foreign('signed_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('digitization_reports');
    }
};
