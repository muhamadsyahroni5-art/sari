<?php

namespace App\Console\Commands;

use App\Models\Archive;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class NormalizeArchiveStatus extends Command
{
    protected $signature = 'app:normalize-archive-status {--dry-run}';

    protected $description = 'Samakan status isi berkas dengan status berkas induknya';

    public function handle(): int
    {
        $archives = Archive::with('berkas')
            ->whereNotNull('berkas_id')
            ->get()
            ->filter(fn (Archive $archive) => $archive->berkas
                && $archive->status->value !== $archive->berkas->status);

        $this->table(
            ['ID', 'Nomor Arsip', 'Status Arsip', 'Status Berkas'],
            $archives->map(fn (Archive $archive) => [
                'id' => $archive->id,
                'nomor_arsip' => $archive->nomor_arsip,
                'status_arsip' => $archive->status->value,
                'status_berkas' => $archive->berkas->status,
            ])->all()
        );

        if ($this->option('dry-run')) {
            $this->info("Dry-run: {$archives->count()} arsip akan disamakan.");

            return self::SUCCESS;
        }

        DB::transaction(function () use ($archives) {
            $archives->each(fn (Archive $archive) => $archive->updateQuietly([
                'status' => $archive->berkas->status,
            ]));
        });

        $this->info("Status {$archives->count()} arsip disamakan dengan berkasnya.");

        return self::SUCCESS;
    }
}
