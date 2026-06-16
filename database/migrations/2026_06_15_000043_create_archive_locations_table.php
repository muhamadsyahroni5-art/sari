<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_id')->constrained('archives')->cascadeOnDelete();
            $table->string('gedung')->nullable();
            $table->string('ruang')->nullable();
            $table->string('rak')->nullable();
            $table->string('boks')->nullable();
            $table->string('keterangan_tambahan')->nullable();
            $table->timestamp('tanggal_masuk');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_locations');
    }
};
