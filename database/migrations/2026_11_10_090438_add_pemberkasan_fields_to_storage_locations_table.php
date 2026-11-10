<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->string('kode_unit')->nullable()->index()->after('id');
            $table->year('tahun')->nullable()->after('kode_unit');
            $table->string('indeks')->nullable()->after('tahun');
            $table->string('kode_klasifikasi')->nullable()->index()->after('indeks');
            $table->string('nomor_berkas')->nullable()->after('kode_klasifikasi');
        });
    }

    public function down(): void
    {
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropColumn(['kode_unit', 'tahun', 'indeks', 'kode_klasifikasi', 'nomor_berkas']);
        });
    }
};
