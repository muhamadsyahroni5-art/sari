<?php

namespace App\Console\Commands;

use App\Models\Archive;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class BackfillArchiveNumbers extends Command
{
    protected $signature = 'app:backfill-archive-numbers';

    protected $description = 'Assign nomor_urut to existing archives based on (kode_klasifikasi, tahun) groups ordered by created_at';

    public function handle(): void
    {
        $groups = Archive::select('kode_klasifikasi', 'tahun')
            ->distinct()
            ->whereNull('nomor_urut')
            ->pluck('tahun', 'kode_klasifikasi');

        // Get unique (kode_klasifikasi, tahun) pairs
        $pairs = Archive::whereNull('nomor_urut')
            ->select('kode_klasifikasi', 'tahun')
            ->distinct()
            ->get();

        $this->info('Found '.$pairs->count().' (kode_klasifikasi, tahun) pairs to backfill.');

        DB::transaction(function () use ($pairs) {
            foreach ($pairs as $pair) {
                $archives = Archive::where('kode_klasifikasi', $pair->kode_klasifikasi)
                    ->where('tahun', $pair->tahun)
                    ->whereNull('nomor_urut')
                    ->orderBy('created_at')
                    ->get();

                foreach ($archives as $i => $archive) {
                    $nomorUrut = $i + 1;
                    $archive->updateQuietly([
                        'nomor_urut' => $nomorUrut,
                        'nomor_arsip' => sprintf(
                            '%s/%s/%03d',
                            $archive->kode_klasifikasi,
                            $archive->tahun,
                            $nomorUrut
                        ),
                    ]);
                }

                $this->info('Backfilled '.$archives->count().' archives for '.$pair->kode_klasifikasi.'/'.$pair->tahun);
            }
        });

        $this->info('Backfill complete.');
    }
}
