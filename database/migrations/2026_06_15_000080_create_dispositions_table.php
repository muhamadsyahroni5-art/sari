<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dispositions', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_disposisi')->unique();
            $table->foreignId('incoming_letter_id')->nullable()->constrained('incoming_letters')->nullOnDelete();
            $table->unsignedBigInteger('dari_user_id');
            $table->string('kepada_kode_unit');
            $table->text('catatan_instruksi');
            $table->date('deadline_tindak_lanjut')->nullable();
            $table->string('status')->default('new');
            $table->text('bukti_tindak_lanjut')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('dari_user_id')->references('id')->on('users')->restrictOnDelete();

            $table->index('status');
        });

        Schema::table('dispositions', function (Blueprint $table) {
            $table->index('kepada_kode_unit');
            $table->foreign('kepada_kode_unit')->references('kode_unit')->on('units')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dispositions');
    }
};
