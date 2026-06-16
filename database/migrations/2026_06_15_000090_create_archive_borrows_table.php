<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_borrows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_id')->constrained('archives')->restrictOnDelete();
            $table->unsignedBigInteger('peminjam_id');
            $table->unsignedBigInteger('disetujui_by')->nullable();
            $table->string('status')->default('requested');
            $table->text('alasan_peminjaman');
            $table->date('tanggal_pinjam')->nullable();
            $table->date('tanggal_kembali')->nullable();
            $table->date('batas_waktu');
            $table->text('catatan_persetujuan')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('peminjam_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('disetujui_by')->references('id')->on('users')->nullOnDelete();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_borrows');
    }
};
