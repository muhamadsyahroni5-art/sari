<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class EnsureArchiveFilesExist extends Command
{
    protected $signature = 'archive-files:ensure';

    protected $description = 'Generate dummy PDF files for ArchiveFile records that have no physical file on disk';

    public function handle()
    {
        $rows = DB::table('archive_files')->whereNull('deleted_at')->get();
        $count = 0;

        foreach ($rows as $row) {
            $disk = $row->disk ?? config('filesystems.default');
            if (! Storage::disk($disk)->exists($row->file_path)) {
                Storage::disk($disk)->put($row->file_path, $this->generateDummyPdf($row->original_name));
                $this->info("Created: {$row->file_path}");
                $count++;
            } else {
                $this->info("Exists: {$row->file_path}");
            }
        }

        $this->info("Done. {$count} files created.");
    }

    private function generateDummyPdf(string $filename): string
    {
        return "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj\n4 0 obj<</Length 44>>stream\nBT/F1 24 Tf/Title..." . $filename . " Tj ET\nendstream\nendobj\nxref\n0 5\ntrailer\n<</Size 5>>\nstartxref\n150\n%%EOF";
    }
}
