<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('retention_schedules', function (Blueprint $table) {
            $table->foreignId('classification_id')->nullable()->constrained('archive_classifications')->nullOnDelete();
        });

        DB::table('retention_schedules')->orderBy('id')->each(function ($rs) {
            if ($rs->classification_id !== null) {
                return;
            }

            $matches = DB::table('archive_classifications')
                ->where('kode_klasifikasi', $rs->kode_klasifikasi)
                ->get();

            if ($matches->count() === 1) {
                DB::table('retention_schedules')
                    ->where('id', $rs->id)
                    ->update(['classification_id' => $matches->first()->id]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('retention_schedules', function (Blueprint $table) {
            $table->dropConstrainedForeignId('classification_id');
        });
    }
};
