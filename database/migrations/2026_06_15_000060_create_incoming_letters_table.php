<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incoming_letters', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_agenda')->unique();
            $table->string('nomor_surat');
            $table->date('tanggal_surat');
            $table->date('tanggal_diterima');
            $table->string('pengirim');
            $table->string('perihal');
            $table->text('isi_ringkas')->nullable();
            $table->string('kode_klasifikasi');
            $table->string('kode_unit_tujuan');
            $table->string('tingkat_keamanan')->default('terbuka');
            $table->string('status')->default('draft');
            $table->string('lampiran')->nullable();
            $table->text('catatan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('verified_by')->references('id')->on('users')->nullOnDelete();

            $table->index('status');
            $table->index('tanggal_surat');
            $table->index('nomor_surat');
        });

        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->index('kode_klasifikasi');
            $table->index('kode_unit_tujuan');
            $table->foreign('kode_klasifikasi')->references('kode_klasifikasi')->on('archive_classifications')->restrictOnDelete();
            $table->foreign('kode_unit_tujuan')->references('kode_unit')->on('units')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incoming_letters');
    }
};
