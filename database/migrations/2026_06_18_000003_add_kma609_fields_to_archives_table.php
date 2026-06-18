<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->json('kriteria_vital')->nullable();
            $table->date('tgl_penetapan_vital')->nullable();
            $table->string('dasar_penetapan_vital')->nullable();
            $table->date('tgl_review_vital_berikutnya')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->dropColumn(['kriteria_vital', 'tgl_penetapan_vital', 'dasar_penetapan_vital', 'tgl_review_vital_berikutnya']);
        });
    }
};
