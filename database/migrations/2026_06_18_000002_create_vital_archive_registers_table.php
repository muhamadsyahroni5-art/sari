<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vital_archive_registers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_id')->constrained()->cascadeOnDelete();
            $table->string('nomor_register')->unique();
            $table->string('unit_pengolah');
            $table->integer('nomor_urut');
            $table->string('jenis_item_series');
            $table->string('media_simpan');
            $table->string('volume');
            $table->year('kurun_waktu_awal')->nullable();
            $table->year('kurun_waktu_akhir')->nullable();
            $table->string('jangka_simpan')->nullable();
            $table->string('status_hukum')->nullable();
            $table->json('metode_pelindungan');
            $table->text('catatan')->nullable();
            $table->text('lokasi_fisik_register')->nullable();

            $table->boolean('is_duplikasi')->default(false);
            $table->boolean('is_dispersal')->default(false);
            $table->boolean('is_digitalisasi')->default(false);
            $table->string('tingkat_keamanan_tambahan')->nullable();

            $table->text('prioritas_recovery')->nullable();
            $table->text('rencana_penyelamatan')->nullable();

            $table->date('tgl_evaluasi_terakhir')->nullable();
            $table->date('tgl_evaluasi_berikutnya')->nullable();

            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['unit_pengolah', 'nomor_urut']);
            $table->index('verified_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vital_archive_registers');
    }
};
