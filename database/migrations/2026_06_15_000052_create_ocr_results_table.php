<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ocr_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('digitization_id')->constrained('digitizations')->cascadeOnDelete();
            $table->foreignId('digitization_file_id')->nullable()->constrained('digitization_files')->nullOnDelete();
            $table->longText('full_text')->nullable();
            $table->text('rekomendasi_nomor_surat')->nullable();
            $table->date('rekomendasi_tanggal')->nullable();
            $table->text('rekomendasi_perihal')->nullable();
            $table->float('confidence_score')->default(0);
            $table->string('status')->default('pending');
            $table->text('error_message')->nullable();
            $table->integer('durasi_proses_detik')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('confidence_score');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ocr_results');
    }
};
