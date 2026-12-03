<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->string('kategori_arsip')->default('biasa')->after('status')->index();
            $table->string('media_simpan')->nullable()->after('kategori_arsip');
            $table->json('metode_pelindungan')->nullable()->after('media_simpan');
            $table->string('lokasi_simpan_khusus')->nullable()->after('metode_pelindungan');
            $table->string('status_hukum')->nullable()->after('lokasi_simpan_khusus');
            $table->string('jangka_simpan')->nullable()->after('status_hukum');
            $table->string('kategori_terjaga')->nullable()->after('jangka_simpan');
            $table->text('dasar_penetapan')->nullable()->after('kategori_terjaga');
        });
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->dropColumn([
                'kategori_arsip',
                'media_simpan',
                'metode_pelindungan',
                'lokasi_simpan_khusus',
                'status_hukum',
                'jangka_simpan',
                'kategori_terjaga',
                'dasar_penetapan',
            ]);
        });
    }
};
