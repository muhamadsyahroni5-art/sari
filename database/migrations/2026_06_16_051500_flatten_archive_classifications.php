<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\QueryException;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            if (Schema::hasColumn('archive_classifications', 'parent_kode')) {
                $table->dropUnique('archive_classifications_parent_kode_kode_klasifikasi_unique');
                $table->dropColumn('parent_kode');
            }

            if (Schema::hasColumn('archive_classifications', 'tingkat')) {
                $table->dropColumn('tingkat');
            }
        });

        try {
            Schema::table('archive_classifications', function (Blueprint $table) {
                $table->unique('kode_klasifikasi');
            });
        } catch (QueryException $e) {
            if (! str_contains($e->getMessage(), 'Duplicate key name')) {
                throw $e;
            }
        }
    }

    public function down(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->dropUnique('archive_classifications_kode_klasifikasi_unique');
            $table->string('parent_kode')->nullable()->after('nama_klasifikasi');
            $table->tinyInteger('tingkat')->default(0)->after('parent_kode');
            $table->unique(['parent_kode', 'kode_klasifikasi']);
        });
    }
};
