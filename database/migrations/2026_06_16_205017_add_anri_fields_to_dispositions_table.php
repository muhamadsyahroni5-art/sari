<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dispositions', function (Blueprint $table) {
            $table->string('jenis_instruksi')->default('disposisi')->after('catatan_instruksi');
            $table->text('tujuan_lainnya')->nullable()->after('kepada_kode_unit');
            $table->string('lampiran')->nullable()->after('tujuan_lainnya');
        });
    }

    public function down(): void
    {
        Schema::table('dispositions', function (Blueprint $table) {
            $table->dropColumn(['jenis_instruksi', 'tujuan_lainnya', 'lampiran']);
        });
    }
};
