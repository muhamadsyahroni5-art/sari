<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('retention_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('kode_klasifikasi');
            $table->string('jenis_arsip');
            $table->integer('retensi_aktif_tahun');
            $table->integer('retensi_inaktif_tahun');
            $table->string('nasib_akhir');
            $table->text('dasar_pertimbangan')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

        });

        Schema::table('retention_schedules', function (Blueprint $table) {
            $table->index('kode_klasifikasi');
            $table->foreign('kode_klasifikasi')->references('kode_klasifikasi')->on('archive_classifications')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('retention_schedules');
    }
};
