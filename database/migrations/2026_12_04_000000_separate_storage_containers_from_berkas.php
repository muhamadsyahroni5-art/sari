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
            $table->string('kode_boks', 50)->nullable()->after('id');
            $table->softDeletes();
        });

        Schema::table('archive_berkas', function (Blueprint $table) {
            $table->string('nomor_map', 100)->nullable()->after('storage_location_id');
            $table->dropColumn(['nomor_rak', 'nomor_boks']);
        });

        Schema::table('archives', function (Blueprint $table) {
            $table->dropColumn(['nomor_rak', 'nomor_boks']);
        });

        Schema::table('archive_locations', function (Blueprint $table) {
            $table->foreignId('storage_location_id')->nullable()->after('archive_id')
                ->constrained('storage_locations')->nullOnDelete();
        });

        $this->backfillKodeBoks();
        $this->backfillNomorMap();
        $this->backfillArchiveLocations();

        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropIndex(['kode_unit']);
            $table->dropIndex(['kode_klasifikasi']);
        });

        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropColumn(['kode_unit', 'tahun', 'indeks', 'kode_klasifikasi', 'nomor_berkas', 'map']);

            $table->unique('kode_boks');
            $table->unique(['ruang', 'rak', 'box']);
        });
    }

    public function down(): void
    {
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropUnique(['ruang', 'rak', 'box']);
            $table->dropUnique(['kode_boks']);

            $table->string('kode_unit')->nullable()->index()->after('id');
            $table->year('tahun')->nullable()->after('kode_unit');
            $table->string('indeks')->nullable()->after('tahun');
            $table->string('kode_klasifikasi')->nullable()->index()->after('indeks');
            $table->string('nomor_berkas')->nullable()->after('kode_klasifikasi');
            $table->string('map', 100)->nullable()->after('box');

            $table->dropSoftDeletes();
            $table->dropColumn('kode_boks');
        });

        Schema::table('archive_berkas', function (Blueprint $table) {
            $table->string('nomor_rak')->nullable()->after('storage_location_id');
            $table->string('nomor_boks')->nullable()->after('nomor_rak');
            $table->dropColumn('nomor_map');
        });

        Schema::table('archives', function (Blueprint $table) {
            $table->string('nomor_boks')->nullable()->after('lokasi_fisik');
            $table->string('nomor_rak')->nullable()->after('nomor_boks');
        });

        Schema::table('archive_locations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('storage_location_id');
        });
    }

    private function backfillKodeBoks(): void
    {
        foreach (DB::table('storage_locations')->orderBy('id')->get() as $location) {
            $base = collect([$location->ruang, $location->rak, $location->box])
                ->filter()
                ->implode('-');

            $base = strtoupper(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $base), '-'));
            $base = $base !== '' ? substr($base, 0, 40) : 'BOKS';

            DB::table('storage_locations')->where('id', $location->id)->update([
                'kode_boks' => $base.'-'.$location->id,
            ]);
        }
    }

    private function backfillArchiveLocations(): void
    {
        $now = now();
        $locations = DB::table('storage_locations')->get()->keyBy('id');

        DB::table('archives')
            ->whereNotNull('storage_location_id')
            ->orderBy('id')
            ->chunkById(200, function ($archives) use ($locations, $now) {
                foreach ($archives as $archive) {
                    $location = $locations[$archive->storage_location_id] ?? null;

                    if (! $location) {
                        continue;
                    }

                    DB::table('archive_locations')->insert([
                        'archive_id' => $archive->id,
                        'storage_location_id' => $location->id,
                        'ruang' => $location->ruang,
                        'rak' => $location->rak,
                        'boks' => $location->box,
                        'tanggal_masuk' => $archive->updated_at ?? $now,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });
    }

    private function backfillNomorMap(): void
    {
        $maps = DB::table('storage_locations')->pluck('map', 'id');

        foreach (DB::table('archive_berkas')->whereNotNull('storage_location_id')->get(['id', 'storage_location_id']) as $berkas) {
            $map = $maps[$berkas->storage_location_id] ?? null;

            if ($map) {
                DB::table('archive_berkas')->where('id', $berkas->id)->update(['nomor_map' => $map]);
            }
        }
    }
};
