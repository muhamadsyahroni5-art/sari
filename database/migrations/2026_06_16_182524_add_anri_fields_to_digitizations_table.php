<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('digitizations', function (Blueprint $table) {
            $table->string('jenis_alih_media', 50)->default('scan')->after('kondisi_fisik');
            $table->string('media_asal', 100)->nullable()->after('jenis_alih_media');
            $table->string('media_hasil', 100)->nullable()->after('media_asal');
            $table->string('resolusi', 50)->nullable()->after('media_hasil');
            $table->text('dasar_hukum')->nullable()->after('resolusi');
            $table->date('tgl_mulai')->nullable()->after('dasar_hukum');
            $table->date('tgl_selesai')->nullable()->after('tgl_mulai');
            $table->string('ketua_tim', 100)->nullable()->after('tgl_selesai');
            $table->json('anggota_tim')->nullable()->after('ketua_tim');
            $table->integer('jumlah_media')->default(0)->after('anggota_tim');
            $table->string('lokasi_hasil', 100)->nullable()->after('jumlah_media');
        });
    }

    public function down(): void
    {
        Schema::table('digitizations', function (Blueprint $table) {
            $table->dropColumn([
                'jenis_alih_media',
                'media_asal',
                'media_hasil',
                'resolusi',
                'dasar_hukum',
                'tgl_mulai',
                'tgl_selesai',
                'ketua_tim',
                'anggota_tim',
                'jumlah_media',
                'lokasi_hasil',
            ]);
        });
    }
};
