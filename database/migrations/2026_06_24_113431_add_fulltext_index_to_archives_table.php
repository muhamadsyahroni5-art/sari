<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE archives ADD FULLTEXT ft_archives_search(nomor_arsip, judul_arsip, uraian, keterangan)');
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'mysql') {
            Schema::table('archives', function (Blueprint $table) {
                $table->dropIndex('ft_archives_search');
            });
        }
    }
};
