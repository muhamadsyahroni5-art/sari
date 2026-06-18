<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guarded_archives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_id')->constrained()->cascadeOnDelete();
            $table->string('kategori');
            $table->string('nomor_register')->unique();
            $table->string('status')->default('identified');
            $table->text('dasar_penetapan')->nullable();
            $table->string('unit_pengolah');
            $table->text('keterangan')->nullable();

            $table->date('tgl_identifikasi')->nullable();
            $table->date('tgl_pemberkasan')->nullable();
            $table->date('tgl_pelaporan')->nullable();
            $table->json('dokumen_pelaporan')->nullable();

            $table->date('tgl_penyerahan')->nullable();
            $table->string('nomor_ba_penyerahan')->nullable();
            $table->string('file_ba_penyerahan')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index('kategori');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guarded_archives');
    }
};
