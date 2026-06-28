<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\ExportExcelJob;
use App\Jobs\ExportPdfJob;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveDisposal;
use App\Models\Digitization;
use App\Models\SavedReport;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class ReportController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function exportPdf(Request $request)
    {
        $type = $request->input('type', 'archives');

        $queueConnection = config('queue.default');
        if ($queueConnection !== 'sync' || $request->boolean('queue')) {
            ExportPdfJob::dispatch(
                $type,
                $request->input('status'),
                $request->input('date_from'),
                $request->input('date_to'),
                auth()->id(),
                $request->input('title'),
                $request->boolean('save'),
            );

            $labels = [
                'archives' => 'Arsip',
                'digitizations' => 'Digitasi',
                'disposals' => 'Penyusutan',
                'borrowings' => 'Peminjaman',
            ];
            $label = $labels[$type] ?? ucfirst($type);

            $this->activityLog->log('export_pdf', 'reports', auth()->user(), 'Export PDF laporan '.$type.' (queued)');

            if ($request->wantsJson()) {
                return response()->json(['message' => 'Ekspor PDF sedang diproses.']);
            }

            return redirect()->back()->with('success', 'Ekspor PDF "'.$label.'" sedang diproses. Anda akan mendapat notifikasi setelah selesai.');
        }

        $labels = [
            'archives' => 'Arsip',
            'digitizations' => 'Digitasi',
            'disposals' => 'Penyusutan',
            'borrowings' => 'Peminjaman',
        ];
        $label = $labels[$type] ?? ucfirst($type);

        $data = $this->getReportData(
            $type,
            $request->input('status'),
            $request->input('date_from'),
            $request->input('date_to'),
        );

        $this->activityLog->log('export_pdf', 'reports', auth()->user(), 'Export PDF laporan '.$type);

        $html = view('exports.report-pdf', [
            'type' => $type,
            'label' => $label,
            'data' => $data,
            'filters' => [
                'status' => $request->input('status'),
                'date_from' => $request->input('date_from'),
                'date_to' => $request->input('date_to'),
            ],
            'generatedBy' => auth()->user()?->name ?? 'System',
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isPhpEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $filename = 'laporan-'.$type.'-'.now()->format('Y-m-d').'.pdf';
        $pdfOutput = $dompdf->output();

        if ($request->boolean('save') && $request->filled('title')) {
            $path = 'reports/'.$filename;
            Storage::put($path, $pdfOutput);

            SavedReport::create([
                'user_id' => auth()->id(),
                'type' => $type,
                'format' => 'pdf',
                'title' => $request->input('title'),
                'parameters' => $request->only(['date_from', 'date_to', 'status']),
                'filename' => $filename,
                'file_path' => $path,
                'file_size' => strlen($pdfOutput),
            ]);
        }

        return response($pdfOutput, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function exportExcel(Request $request)
    {
        $type = $request->input('type', 'archives');

        $queueConnection = config('queue.default');
        if ($queueConnection !== 'sync' || $request->boolean('queue')) {
            ExportExcelJob::dispatch(
                $type,
                $request->input('status'),
                $request->input('date_from'),
                $request->input('date_to'),
                auth()->id(),
                $request->input('title'),
                $request->boolean('save'),
            );

            $labels = [
                'archives' => 'Arsip',
                'digitizations' => 'Digitasi',
                'disposals' => 'Penyusutan',
                'borrowings' => 'Peminjaman',
            ];
            $label = $labels[$type] ?? ucfirst($type);

            $this->activityLog->log('export_excel', 'reports', auth()->user(), 'Export Excel laporan '.$type.' (queued)');

            if ($request->wantsJson()) {
                return response()->json(['message' => 'Ekspor Excel sedang diproses.']);
            }

            return redirect()->back()->with('success', 'Ekspor Excel "'.$label.'" sedang diproses. Anda akan mendapat notifikasi setelah selesai.');
        }

        $data = $this->getReportData(
            $type,
            $request->input('status'),
            $request->input('date_from'),
            $request->input('date_to'),
        );
        $headers = $this->getExcelHeaders($type);

        $this->activityLog->log('export_excel', 'reports', auth()->user(), 'Export Excel laporan '.$type);

        $filename = 'laporan-'.$type.'-'.now()->format('Y-m-d').'.xlsx';
        $tempPath = storage_path('app/temp/'.$filename);

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues($headers, $headerStyle));

        foreach ($data as $row) {
            $writer->addRow(Row::fromValues($row));
        }

        $writer->close();

        if ($request->boolean('save') && $request->filled('title')) {
            $path = 'reports/'.$filename;
            Storage::put($path, file_get_contents($tempPath));

            SavedReport::create([
                'user_id' => auth()->id(),
                'type' => $type,
                'format' => 'excel',
                'title' => $request->input('title'),
                'parameters' => $request->only(['date_from', 'date_to', 'status']),
                'filename' => $filename,
                'file_path' => $path,
                'file_size' => filesize($tempPath),
            ]);
        }

        return response()->download($tempPath, $filename)->deleteFileAfterSend(true);
    }

    private function getReportData(string $type, ?string $status = null, ?string $dateFrom = null, ?string $dateTo = null): array
    {
        $archiveFilter = $status ? match ($status) {
            'aktif' => ['active'],
            'inaktif' => ['inactive'],
            'vital' => ['vital'],
            'permanen' => ['permanent'],
            'diproses' => ['verification'],
            'selesai' => ['active', 'inactive', 'vital', 'permanent'],
            'ditolak' => ['destroyed'],
            default => [$status],
        } : null;

        $digitizationFilter = $status ? match ($status) {
            'diproses' => ['register', 'scan', 'ocr', 'qc', 'revision', 'verification'],
            'selesai' => ['approved'],
            'ditolak' => null,
            default => [$status],
        } : null;

        $disposalFilter = $status ? match ($status) {
            'diproses' => ['identified', 'proposed', 'reviewed'],
            'selesai' => ['destroyed', 'transferred'],
            'ditolak' => ['rejected'],
            default => [$status],
        } : null;

        $borrowFilter = $status ? match ($status) {
            'diproses' => ['requested', 'approved', 'borrowed', 'overdue', 'needs_revision'],
            'selesai' => ['returned'],
            'ditolak' => ['rejected'],
            default => [$status],
        } : null;

        return match ($type) {
            'archives' => Archive::visibleForUser()->select(['nomor_arsip', 'judul_arsip', 'kode_klasifikasi', 'kode_unit', 'status', 'tahun'])
                ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit'])])
                ->when($archiveFilter, fn ($q) => $q->whereIn('status', $archiveFilter))
                ->when($dateFrom, fn ($q) => $q->whereDate('created_at', '>=', $dateFrom))
                ->when($dateTo, fn ($q) => $q->whereDate('created_at', '<=', $dateTo))
                ->get()
                ->map(fn ($a) => [
                    'nomor_arsip' => $a->nomor_arsip,
                    'judul_arsip' => $a->judul_arsip,
                    'klasifikasi' => $a->classification?->nama_klasifikasi ?? '-',
                    'unit' => $a->unit?->nama_unit ?? '-',
                    'status' => ucfirst($a->status->value),
                    'tahun' => (string) $a->tahun,
                ])->toArray(),
            'digitizations' => Digitization::select(['nomor_register', 'archive_id', 'status', 'created_by', 'created_at'])
                ->with(['archive' => fn ($q) => $q->select(['id', 'nomor_arsip']), 'creator' => fn ($q) => $q->select(['id', 'name'])])
                ->when($digitizationFilter, fn ($q) => $q->whereIn('status', $digitizationFilter))
                ->when($dateFrom, fn ($q) => $q->whereDate('created_at', '>=', $dateFrom))
                ->when($dateTo, fn ($q) => $q->whereDate('created_at', '<=', $dateTo))
                ->get()
                ->map(fn ($d) => [
                    'nomor_register' => $d->nomor_register,
                    'nomor_arsip' => $d->archive?->nomor_arsip ?? '-',
                    'status' => ucfirst($d->status->value),
                    'dibuat_oleh' => $d->creator?->name ?? '-',
                    'tanggal' => (string) $d->created_at,
                ])->toArray(),
            'disposals' => ArchiveDisposal::select(['nomor_usul', 'archive_id', 'jenis', 'status', 'created_by'])
                ->with(['archive' => fn ($q) => $q->select(['id', 'nomor_arsip']), 'creator' => fn ($q) => $q->select(['id', 'name'])])
                ->when($disposalFilter, fn ($q) => $q->whereIn('status', $disposalFilter))
                ->when($dateFrom, fn ($q) => $q->whereDate('created_at', '>=', $dateFrom))
                ->when($dateTo, fn ($q) => $q->whereDate('created_at', '<=', $dateTo))
                ->get()
                ->map(fn ($d) => [
                    'nomor_usul' => $d->nomor_usul,
                    'nomor_arsip' => $d->archive?->nomor_arsip ?? '-',
                    'jenis' => ucfirst($d->jenis),
                    'status' => ucfirst($d->status->value),
                    'dibuat_oleh' => $d->creator?->name ?? '-',
                ])->toArray(),
            'borrowings' => ArchiveBorrow::select(['id', 'archive_id', 'peminjam_id', 'tanggal_pinjam', 'tanggal_kembali', 'status'])
                ->with(['archive' => fn ($q) => $q->select(['id', 'nomor_arsip']), 'peminjam' => fn ($q) => $q->select(['id', 'name'])])
                ->when($borrowFilter, fn ($q) => $q->whereIn('status', $borrowFilter))
                ->when($dateFrom, fn ($q) => $q->whereDate('tanggal_pinjam', '>=', $dateFrom))
                ->when($dateTo, fn ($q) => $q->whereDate('tanggal_pinjam', '<=', $dateTo))
                ->get()
                ->map(fn ($b) => [
                    'id' => (string) $b->id,
                    'nomor_arsip' => $b->archive?->nomor_arsip ?? '-',
                    'peminjam' => $b->peminjam?->name ?? '-',
                    'tanggal_pinjam' => (string) $b->tanggal_pinjam,
                    'tanggal_kembali' => (string) ($b->tanggal_kembali ?? '-'),
                    'status' => ucfirst($b->status->value),
                ])->toArray(),
            default => [],
        };
    }

    private function getExcelHeaders(string $type): array
    {
        return match ($type) {
            'archives' => ['Nomor Arsip', 'Judul Arsip', 'Klasifikasi', 'Unit', 'Status', 'Tahun'],
            'digitizations' => ['Nomor Register', 'Arsip', 'Status', 'Dibuat Oleh', 'Tanggal'],
            'disposals' => ['Nomor Usul', 'Arsip', 'Jenis', 'Status', 'Dibuat Oleh'],
            'borrowings' => ['Nomor Peminjaman', 'Arsip', 'Peminjam', 'Tgl Pinjam', 'Tgl Kembali', 'Status'],
            default => [],
        };
    }
}
