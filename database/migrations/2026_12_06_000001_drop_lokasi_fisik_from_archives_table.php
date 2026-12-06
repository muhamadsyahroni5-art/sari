<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $hasLegacyLocation = DB::table('archives')
            ->whereNotNull('lokasi_fisik')
            ->where('lokasi_fisik', '!=', '')
            ->exists();

        if ($hasLegacyLocation) {
            throw new RuntimeException('Kolom archives.lokasi_fisik masih berisi data. Pindahkan ke lokasi penyimpanan sebelum migrasi.');
        }

        Schema::table('archives', function (Blueprint $table) {
            $table->dropColumn('lokasi_fisik');
        });
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->string('lokasi_fisik')->nullable();
        });
    }
};
