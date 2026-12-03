<?php

namespace App\Console\Commands;

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class SyncArchiveRetentionStatus extends Command
{
    protected $signature = 'archives:sync-retention';

    protected $description = 'Sinkronkan status arsip aktif/inaktif sesuai masa retensi aktif';

    public function __construct(private readonly NotificationService $notification)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $changed = 0;

        Archive::query()
            ->whereIn('status', [ArchiveStatus::Active->value, ArchiveStatus::Inactive->value])
            ->whereNotNull('retention_schedule_id')
            ->whereNotNull('tahun')
            ->with('retentionSchedule')
            ->chunkById(200, function ($archives) use (&$changed) {
                foreach ($archives as $archive) {
                    $status = $archive->retentionSchedule?->statusForYear($archive->tahun);

                    if ($status !== null && $status !== $archive->status) {
                        $archive->update(['status' => $status]);
                        $changed++;

                        if ($status === ArchiveStatus::Inactive) {
                            $this->notification->archiveRetentionExpired($archive);
                        }
                    }
                }
            });

        $this->info("Status {$changed} arsip disinkronkan.");

        return self::SUCCESS;
    }
}
