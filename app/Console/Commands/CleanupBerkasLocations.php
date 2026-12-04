<?php

namespace App\Console\Commands;

use App\Models\Archive;
use App\Models\ArchiveBerkas;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CleanupBerkasLocations extends Command
{
    protected $signature = 'app:cleanup-berkas-locations';

    protected $description = 'Backfill lokasi berkas dari isinya dan rapikan status berkas lama yang belum punya lokasi';

    public function handle(): void
    {
        $backfilled = 0;
        $normalized = 0;
        $drafted = 0;

        DB::transaction(function () use (&$backfilled, &$normalized, &$drafted) {
            ArchiveBerkas::whereNull('storage_location_id')
                ->each(function (ArchiveBerkas $berkas) use (&$backfilled) {
                    $locationId = $berkas->items()->whereNotNull('storage_location_id')->value('storage_location_id');

                    if ($locationId) {
                        $berkas->updateQuietly(['storage_location_id' => $locationId]);
                        $backfilled++;
                    }
                });

            ArchiveBerkas::where('status', 'vital')
                ->each(function (ArchiveBerkas $berkas) use (&$normalized) {
                    $berkas->updateQuietly([
                        'kategori_arsip' => $berkas->kategori_arsip === 'biasa' ? 'vital' : $berkas->kategori_arsip,
                        'status' => $berkas->storage_location_id ? 'active' : 'draft',
                    ]);
                    $normalized++;
                });

            $drafted = ArchiveBerkas::whereNull('storage_location_id')
                ->where('status', '!=', 'draft')
                ->update(['status' => 'draft']);
        });

        $orphans = Archive::whereNull('berkas_id')->pluck('nomor_arsip');

        $this->info("Lokasi berkas di-backfill dari isi: {$backfilled}");
        $this->info("Status vital lama dinormalisasi: {$normalized}");
        $this->info("Berkas tanpa lokasi dijadikan draft: {$drafted}");
        $this->info("Arsip tanpa berkas (perlu ditautkan manual): {$orphans->count()}".($orphans->isNotEmpty() ? ' -> '.$orphans->implode(', ') : ''));
    }
}
