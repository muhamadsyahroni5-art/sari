<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('outgoing_letters', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_surat')->nullable()->unique();
            $table->date('tanggal_surat')->nullable();
            $table->string('perihal');
            $table->string('tujuan');
            $table->text('isi_surat');
            $table->string('kode_klasifikasi');
            $table->string('kode_unit_pengirim');
            $table->string('tingkat_keamanan')->default('terbuka');
            $table->string('status')->default('draft');
            $table->string('lampiran')->nullable();
            $table->text('catatan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->unsignedBigInteger('approved_by')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->unsignedBigInteger('signed_by')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('reviewed_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('approved_by')->references('id')->on('users')->nullOnDelete();
            $table->foreign('signed_by')->references('id')->on('users')->nullOnDelete();

            $table->index('status');
            $table->index('tanggal_surat');
        });

        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->index('kode_klasifikasi');
            $table->index('kode_unit_pengirim');
            $table->foreign('kode_klasifikasi')->references('kode_klasifikasi')->on('archive_classifications')->restrictOnDelete();
            $table->foreign('kode_unit_pengirim')->references('kode_unit')->on('units')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('outgoing_letters');
    }
};
