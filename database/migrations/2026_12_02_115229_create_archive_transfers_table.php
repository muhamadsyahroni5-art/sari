<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_transfers', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_berita_acara')->unique();
            $table->string('kode_unit');
            $table->string('status')->default('draft');
            $table->foreignId('tujuan_storage_location_id')->nullable()->constrained('storage_locations')->nullOnDelete();
            $table->text('catatan')->nullable();
            $table->date('tanggal_pindah')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('completed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('kode_unit')->references('kode_unit')->on('units')->restrictOnDelete();
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_transfers');
    }
};
