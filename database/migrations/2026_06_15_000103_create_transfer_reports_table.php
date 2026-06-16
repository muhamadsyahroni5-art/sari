<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transfer_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_disposal_id')->constrained('archive_disposals')->cascadeOnDelete();
            $table->string('nomor_berita_acara')->unique();
            $table->date('tanggal_serah');
            $table->string('lembaga_tujuan');
            $table->string('file_path');
            $table->unsignedBigInteger('executed_by')->nullable();
            $table->timestamps();

            $table->foreign('executed_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfer_reports');
    }
};
