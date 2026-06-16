<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->dropUnique('archive_classifications_kode_klasifikasi_unique');
        });

        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->unique(['parent_kode', 'kode_klasifikasi']);
        });
    }

    public function down(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->dropUnique(['parent_kode', 'kode_klasifikasi']);
        });

        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->unique('kode_klasifikasi');
        });
    }
};
