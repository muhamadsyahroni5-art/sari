<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('positions', function (Blueprint $table) {
            $table->id();
            $table->string('kode_jabatan')->unique();
            $table->string('nama_jabatan');
            $table->string('kode_unit');
            $table->string('level')->default('staff');
            $table->text('deskripsi')->nullable();
            $table->timestamps();
            $table->softDeletes();

        });

        Schema::table('positions', function (Blueprint $table) {
            $table->index('kode_unit');
            $table->foreign('kode_unit')->references('kode_unit')->on('units')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('positions');
    }
};
