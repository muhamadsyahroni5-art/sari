<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->string('jenis_lokasi', 20)->default('active')->after('box');
        });

        // Boks yang seluruh berkasnya inaktif dianggap bagian sentral arsip inaktif.
        foreach (DB::table('storage_locations')->get(['id']) as $location) {
            $statuses = DB::table('archive_berkas')
                ->where('storage_location_id', $location->id)
                ->whereNull('deleted_at')
                ->pluck('status');

            if ($statuses->isNotEmpty() && $statuses->every(fn (string $status) => $status === 'inactive')) {
                DB::table('storage_locations')->where('id', $location->id)->update(['jenis_lokasi' => 'inactive']);
            }
        }
    }

    public function down(): void
    {
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropColumn('jenis_lokasi');
        });
    }
};
