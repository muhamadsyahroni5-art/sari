<?php

namespace App\Jobs;

use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveDisposal;
use App\Models\Digitization;
use App\Models\SavedReport;
use App\Models\User;
use App\Notifications\ActionNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class ExportExcelJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $type,
        public ?string $status,
        public ?string $dateFrom,
        public ?string $dateTo,
        public int $userId,
        public ?string $title = null,
        public bool $save = false,
    ) {}

    public function handle(): void
    {
        $data = $this->getReportData();
        $headers = $this->getHeaders();

        $label = match ($this->type) {
            'archives' => 'Arsip',
            'digitizations' => 'Digitasi',
            'disposals' => 'Penyusutan',
            'borrowings' => 'Peminjaman',
            default => ucfirst($this->type),
        };

        $filename = 'laporan-'.$this->type.'-'.now()->format('Y-m-d-H-i-s').'.xlsx';

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $tempPath = storage_path('app/temp/'.$filename);

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues($headers, $headerStyle));

        foreach ($data as $row) {
            $writer->addRow(Row::fromValues($row));
        }

        $writer->close();

        if ($this->save && $this->title) {
            $path = 'reports/'.$filename;
            Storage::put($path, file_get_contents($tempPath));

            SavedReport::create([
                'user_id' => $this->userId,
                'type' => $this->type,
                'format' => 'excel',
                'title' => $this->title,
                'parameters' => [
                    'date_from' => $this->dateFrom,
                    'date_to' => $this->dateTo,
                    'status' => $this->status,
                ],
                'filename' => $filename,
                'file_path' => $path,
                'file_size' => filesize($tempPath),
            ]);
        }

        $user = User::find($this->userId);
        if ($user) {
            $user->notify(new ActionNotification(
                'export.completed',
                'Ekspor Excel "'.$label.'" selesai. File: '.$filename,
                $this->save ? url('/admin/reports') : null,
                'file-text',
            ));
        }

        unlink($tempPath);
    }

    private function getReportData(): array
    {
        $query = match ($this->type) {
            'archives' => Archive::query()->with(['classification', 'unit', 'securityLevel', 'creator']),
            'digitizations' => Digitization::query()->with(['archive', 'creator']),
            'disposals' => ArchiveDisposal::query()->with(['archive', 'creator']),
            'borrowings' => ArchiveBorrow::query()->with(['archive', 'peminjam', 'penyetuju']),
            default => Archive::query()->with(['classification', 'unit', 'securityLevel', 'creator']),
        };

        if ($this->status) {
            $query->where('status', $this->status);
        }

        if ($this->dateFrom) {
            $query->whereDate('created_at', '>=', $this->dateFrom);
        }

        if ($this->dateTo) {
            $query->whereDate('created_at', '<=', $this->dateTo);
        }

        return $query->get()->map(fn ($item) => $item->toArray())->toArray();
    }

    private function getHeaders(): array
    {
        return match ($this->type) {
            'archives' => ['No. Arsip', 'Judul', 'Klasifikasi', 'Unit', 'Status', 'Tahun', 'Dibuat Oleh', 'Tanggal Dibuat'],
            'digitizations' => ['ID', 'Arsip', 'Status', 'Dibuat Oleh', 'Tanggal'],
            'disposals' => ['ID', 'Arsip', 'Status', 'Diajukan Oleh', 'Tanggal'],
            'borrowings' => ['ID', 'Arsip', 'Peminjam', 'Status', 'Tanggal Pinjam', 'Tanggal Kembali'],
            default => ['ID', 'Nama', 'Deskripsi', 'Status', 'Tanggal'],
        };
    }
}
