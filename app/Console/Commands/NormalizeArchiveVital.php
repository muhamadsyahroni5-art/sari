<?php

namespace App\Console\Commands;

use App\Models\Archive;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class NormalizeArchiveVital extends Command
{
    protected $signature = 'app:normalize-archive-vital {--dry-run}';

    protected $description = 'Pindahkan status vital lama menjadi kategori arsip dan pulihkan status siklus hidupnya';

    public function handle(): int
    {
        $archives = Archive::with(['berkas', 'retentionSchedule'])
            ->where('status', 'vital')
            ->get();

        $rows = $archives->map(function (Archive $archive) {
            $status = $archive->berkas?->status
                ?? $archive->retentionSchedule?->statusForYear($archive->tahun)?->value;

            return [
                'id' => $archive->id,
                'nomor_arsip' => $archive->nomor_arsip,
                'status_lama' => $archive->status->value,
                'status_baru' => $status ?? $archive->status->value,
            ];
        });

        if ($rows->isNotEmpty()) {
            $this->table(['ID', 'Nomor Arsip', 'Status Lama', 'Status Baru'], $rows->all());
        }

        $skipped = $rows->filter(fn (array $row) => $row['status_baru'] === 'vital');

        if ($this->option('dry-run')) {
            $this->info("Dry-run: {$rows->count()} arsip akan dinormalisasi, {$skipped->count()} dilewati.");

            return self::SUCCESS;
        }

        DB::transaction(function () use ($archives, $rows) {
            foreach ($archives as $archive) {
                $status = $rows->firstWhere('id', $archive->id)['status_baru'];

                if ($status === 'vital') {
                    continue;
                }

                $archive->updateQuietly([
                    'kategori_arsip' => 'vital',
                    'status' => $status,
                ]);
            }
        });

        $this->info('Dinormalisasi: '.($rows->count() - $skipped->count()).", dilewati: {$skipped->count()}");

        return self::SUCCESS;
    }
}
