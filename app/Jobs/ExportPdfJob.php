<?php

namespace App\Jobs;

use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveDisposal;
use App\Models\Digitization;
use App\Models\SavedReport;
use App\Models\User;
use App\Notifications\ActionNotification;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class ExportPdfJob implements ShouldQueue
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

        $label = match ($this->type) {
            'archives' => 'Arsip',
            'digitizations' => 'Digitasi',
            'disposals' => 'Penyusutan',
            'borrowings' => 'Peminjaman',
            default => ucfirst($this->type),
        };

        $html = view('exports.report-pdf', [
            'type' => $this->type,
            'label' => $label,
            'data' => $data,
            'filters' => [
                'status' => $this->status,
                'date_from' => $this->dateFrom,
                'date_to' => $this->dateTo,
            ],
            'generatedBy' => User::find($this->userId)?->name ?? 'System',
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isPhpEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $filename = 'laporan-'.$this->type.'-'.now()->format('Y-m-d-H-i-s').'.pdf';
        $output = $dompdf->output();

        if ($this->save && $this->title) {
            $path = 'reports/'.$filename;
            Storage::put($path, $output);

            SavedReport::create([
                'user_id' => $this->userId,
                'type' => $this->type,
                'format' => 'pdf',
                'title' => $this->title,
                'parameters' => [
                    'date_from' => $this->dateFrom,
                    'date_to' => $this->dateTo,
                    'status' => $this->status,
                ],
                'filename' => $filename,
                'file_path' => $path,
                'file_size' => strlen($output),
            ]);
        }

        $user = User::find($this->userId);
        if ($user) {
            $user->notify(new ActionNotification(
                'export.completed',
                'Ekspor PDF "'.$label.'" selesai. File: '.$filename,
                $this->save ? url('/admin/reports') : null,
                'file-text',
            ));
        }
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

        $records = $query->get();

        return $records->map(fn ($item) => $item->toArray())->toArray();
    }
}
