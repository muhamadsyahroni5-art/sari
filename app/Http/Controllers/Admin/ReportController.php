<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveDisposal;
use App\Models\Digitization;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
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
        $data = Archive::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        return Inertia::render('admin/reports/archives', [
            'data' => $data,
        ]);
    }

    public function digitizations()
    {
        $data = Digitization::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        return Inertia::render('admin/reports/digitizations', [
            'data' => $data,
        ]);
    }

    public function disposals()
    {
        $data = ArchiveDisposal::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        return Inertia::render('admin/reports/disposals', [
            'data' => $data,
        ]);
    }

    public function borrowings()
    {
        $data = ArchiveBorrow::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->get();

        return Inertia::render('admin/reports/borrowings', [
            'data' => $data,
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

        return response($dompdf->output(), 200, [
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

        if (! is_dir(dirname($tempPath))) {
            mkdir(dirname($tempPath), 0755, true);
        }

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues($headers, $headerStyle));

        foreach ($data as $row) {
            $writer->addRow(Row::fromValues($row));
        }

        $writer->close();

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
