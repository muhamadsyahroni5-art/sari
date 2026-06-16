<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digitizations', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_register')->unique();
            $table->foreignId('archive_id')->nullable()->constrained('archives')->nullOnDelete();
            $table->string('lokasi_fisik_gedung')->nullable();
            $table->string('lokasi_fisik_ruang')->nullable();
            $table->string('lokasi_fisik_rak')->nullable();
            $table->string('lokasi_fisik_boks')->nullable();
            $table->integer('jumlah_berkas')->default(0);
            $table->integer('jumlah_lembar')->default(0);
            $table->string('kondisi_fisik')->default('baik');
            $table->string('status')->default('register');
            $table->text('catatan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('verified_by')->references('id')->on('users')->nullOnDelete();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('digitizations');
    }
};
