<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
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
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class ReportController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function archives()
    {
        $statusData = Archive::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        $total = $statusData->sum('total');
        $statuses = Archive::query()->selectRaw("
                SUM(CASE WHEN status IN ('active') THEN 1 ELSE 0 END) as aktif,
                SUM(CASE WHEN status IN ('inactive') THEN 1 ELSE 0 END) as inaktif,
                SUM(CASE WHEN status IN ('vital', 'permanent') THEN 1 ELSE 0 END) as vital_permanen,
                SUM(CASE WHEN status IN ('draft') THEN 1 ELSE 0 END) as draft,
                SUM(CASE WHEN status IN ('verification') THEN 1 ELSE 0 END) as verifikasi,
                SUM(CASE WHEN status IN ('destroyed') THEN 1 ELSE 0 END) as musnah
            ")->first();

        return Inertia::render('admin/reports/archives', [
            'data' => $statusData,
            'total' => $total,
            'statuses' => $statuses,
        ]);
    }

    public function digitizations()
    {
        $statusData = Digitization::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        $total = $statusData->sum('total');
        $summary = Digitization::query()->selectRaw("
                SUM(CASE WHEN status IN ('register') THEN 1 ELSE 0 END) as registrasi,
                SUM(CASE WHEN status IN ('scan') THEN 1 ELSE 0 END) as scan,
                SUM(CASE WHEN status IN ('ocr') THEN 1 ELSE 0 END) as ocr,
                SUM(CASE WHEN status IN ('qc', 'revision') THEN 1 ELSE 0 END) as qc_revisi,
                SUM(CASE WHEN status IN ('verification') THEN 1 ELSE 0 END) as verifikasi,
                SUM(CASE WHEN status IN ('approved') THEN 1 ELSE 0 END) as selesai
            ")->first();

        return Inertia::render('admin/reports/digitizations', [
            'data' => $statusData,
            'total' => $total,
            'summary' => $summary,
        ]);
    }

    public function disposals()
    {
        $statusData = ArchiveDisposal::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        $total = $statusData->sum('total');
        $jenisData = ArchiveDisposal::selectRaw('jenis, count(*) as total')
            ->groupBy('jenis')
            ->get();
        $summary = ArchiveDisposal::query()->selectRaw("
                SUM(CASE WHEN status IN ('identified') THEN 1 ELSE 0 END) as teridentifikasi,
                SUM(CASE WHEN status IN ('proposed') THEN 1 ELSE 0 END) as diusulkan,
                SUM(CASE WHEN status IN ('reviewed') THEN 1 ELSE 0 END) as direview,
                SUM(CASE WHEN status IN ('approved') THEN 1 ELSE 0 END) as disetujui,
                SUM(CASE WHEN status IN ('destroyed') THEN 1 ELSE 0 END) as musnah,
                SUM(CASE WHEN status IN ('transferred') THEN 1 ELSE 0 END) as diserahkan,
                SUM(CASE WHEN status IN ('rejected') THEN 1 ELSE 0 END) as ditolak
            ")->first();

        return Inertia::render('admin/reports/disposals', [
            'data' => $statusData,
            'total' => $total,
            'jenis' => $jenisData,
            'summary' => $summary,
        ]);
    }

    public function borrowings()
    {
        $statusData = ArchiveBorrow::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        $total = $statusData->sum('total');
        $summary = ArchiveBorrow::query()->selectRaw("
                SUM(CASE WHEN status IN ('requested') THEN 1 ELSE 0 END) as menunggu,
                SUM(CASE WHEN status IN ('approved') THEN 1 ELSE 0 END) as disetujui,
                SUM(CASE WHEN status IN ('borrowed') THEN 1 ELSE 0 END) as dipinjam,
                SUM(CASE WHEN status IN ('overdue') THEN 1 ELSE 0 END) as terlambat,
                SUM(CASE WHEN status IN ('returned') THEN 1 ELSE 0 END) as dikembalikan,
                SUM(CASE WHEN status IN ('rejected') THEN 1 ELSE 0 END) as ditolak
            ")->first();

        return Inertia::render('admin/reports/borrowings', [
            'data' => $statusData,
            'total' => $total,
            'summary' => $summary,
        ]);
    }

    public function showExportPdf()
    {
        return Inertia::render('admin/reports/export-pdf');
    }

    public function showExportExcel()
    {
        return Inertia::render('admin/reports/export-excel');
    }

    public function exportPdf(Request $request)
    {
        $type = $request->input('type', 'archives');
        $data = $this->getReportData($type);

        $this->activityLog->log('export_pdf', 'reports', auth()->user(), 'Export PDF laporan '.$type);

        $html = view('exports.report-pdf', ['type' => $type, 'data' => $data])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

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
        $data = $this->getReportData($type);
        $headers = $this->getExcelHeaders($type);

        $this->activityLog->log('export_excel', 'reports', auth()->user(), 'Export Excel laporan '.$type);

        $filename = 'laporan-'.$type.'-'.now()->format('Y-m-d').'.xlsx';
        $tempPath = storage_path('app/temp/'.$filename);

        Storage::makeDirectory('temp');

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

    private function getReportData(string $type): array
    {
        return match ($type) {
            'archives' => Archive::with(['classification', 'unit'])->get()->map(fn ($a) => [
                $a->nomor_arsip,
                $a->judul_arsip,
                $a->classification?->nama_klasifikasi ?? '-',
                $a->unit?->nama_unit ?? '-',
                ucfirst($a->status->value),
                (string) $a->tahun,
            ])->toArray(),
            'digitizations' => Digitization::with(['archive', 'creator'])->get()->map(fn ($d) => [
                $d->nomor_register,
                $d->archive?->nomor_arsip ?? '-',
                ucfirst($d->status->value),
                $d->creator?->name ?? '-',
                (string) $d->created_at,
            ])->toArray(),
            'disposals' => ArchiveDisposal::with(['archive', 'creator'])->get()->map(fn ($d) => [
                $d->nomor_usul,
                $d->archive?->nomor_arsip ?? '-',
                ucfirst($d->jenis),
                ucfirst($d->status->value),
                $d->creator?->name ?? '-',
            ])->toArray(),
            'borrowings' => ArchiveBorrow::with(['archive', 'peminjam'])->get()->map(fn ($b) => [
                (string) $b->id,
                $b->archive?->nomor_arsip ?? '-',
                $b->peminjam?->name ?? '-',
                (string) $b->tanggal_pinjam,
                (string) ($b->tanggal_kembali ?? '-'),
                ucfirst($b->status->value),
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
