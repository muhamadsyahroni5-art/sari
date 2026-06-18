<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->dropUnique('vital_archive_registers_unit_pengolah_nomor_urut_unique');
            $table->dropColumn('unit_pengolah');
            $table->unique(['status_hukum', 'nomor_urut']);
        });
    }

    public function down(): void
    {
        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->dropUnique(['status_hukum', 'nomor_urut']);
            $table->string('unit_pengolah', 255)->nullable(false);
            $table->unique(['unit_pengolah', 'nomor_urut']);
        });
    }
};
