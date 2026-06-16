<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archives', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_arsip')->unique();
            $table->string('kode_klasifikasi');
            $table->string('judul_arsip');
            $table->text('uraian')->nullable();
            $table->year('tahun');
            $table->string('kode_unit');
            $table->foreignId('security_level_id')->constrained('security_levels')->restrictOnDelete();
            $table->string('status')->default('draft');
            $table->string('lokasi_fisik')->nullable();
            $table->string('nomor_boks')->nullable();
            $table->string('nomor_rak')->nullable();
            $table->integer('jumlah_berkas')->default(0);
            $table->text('keterangan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('verified_by')->references('id')->on('users')->nullOnDelete();

            $table->index('status');
            $table->index('tahun');
            $table->index('nomor_arsip');
        });

        Schema::table('archives', function (Blueprint $table) {
            $table->index('kode_klasifikasi');
            $table->index('kode_unit');
            $table->foreign('kode_klasifikasi')->references('kode_klasifikasi')->on('archive_classifications')->restrictOnDelete();
            $table->foreign('kode_unit')->references('kode_unit')->on('units')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archives');
    }
};
