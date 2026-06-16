<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_disposals', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_usul')->unique();
            $table->foreignId('archive_id')->constrained('archives')->restrictOnDelete();
            $table->string('jenis');
            $table->string('status')->default('identified');
            $table->text('alasan');
            $table->string('referensi_jra')->nullable();
            $table->string('lembaga_tujuan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->index('status');
            $table->index('jenis');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_disposals');
    }
};
