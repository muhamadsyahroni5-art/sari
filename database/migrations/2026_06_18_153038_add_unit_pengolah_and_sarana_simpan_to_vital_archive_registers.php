<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->string('unit_pengolah', 100)->nullable(false)->after('status_hukum');
            $table->string('sarana_simpan', 255)->nullable()->after('lokasi_fisik_register');
            $table->dropUnique('vital_archive_registers_status_hukum_nomor_urut_unique');
            $table->unique(['unit_pengolah', 'nomor_urut']);
        });
    }

    public function down(): void
    {
        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->dropUnique(['unit_pengolah', 'nomor_urut']);
            $table->dropColumn('sarana_simpan');
            $table->dropColumn('unit_pengolah');
            $table->unique(['status_hukum', 'nomor_urut']);
        });
    }
};
