<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\UsesInstitutionLogo;
use App\Http\Controllers\Controller;
use App\Models\IncomingLetter;
use App\Models\OutgoingLetter;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AgendaController extends Controller
{
    use UsesInstitutionLogo;

    public function incoming(Request $request)
    {
        $this->authorize('viewAny', IncomingLetter::class);

        $letters = $this->queryIncoming($request)->get();

        return Inertia::render('admin/agenda/index', [
            'type' => 'masuk',
            'letters' => $letters->map(fn (IncomingLetter $letter) => $this->incomingRow($letter)),
            'filters' => $request->only(['dari_tanggal', 'sampai_tanggal']),
        ]);
    }

    public function outgoing(Request $request)
    {
        $this->authorize('viewAny', OutgoingLetter::class);

        $letters = $this->queryOutgoing($request)->get();

        return Inertia::render('admin/agenda/index', [
            'type' => 'keluar',
            'letters' => $letters->map(fn (OutgoingLetter $letter) => $this->outgoingRow($letter)),
            'filters' => $request->only(['dari_tanggal', 'sampai_tanggal']),
        ]);
    }

    public function exportPdfIncoming(Request $request)
    {
        $this->authorize('viewAny', IncomingLetter::class);

        $letters = $this->queryIncoming($request)->get();

        return $this->renderPdf('masuk', $letters, $request->only(['dari_tanggal', 'sampai_tanggal']));
    }

    public function exportPdfOutgoing(Request $request)
    {
        $this->authorize('viewAny', OutgoingLetter::class);

        $letters = $this->queryOutgoing($request)->get();

        return $this->renderPdf('keluar', $letters, $request->only(['dari_tanggal', 'sampai_tanggal']));
    }

    private function queryIncoming(Request $request)
    {
        return IncomingLetter::with(['classification', 'unitTujuan', 'creator'])
            ->orderBy('tanggal_diterima')
            ->orderBy('nomor_agenda')
            ->when($dari = $request->query('dari_tanggal'), fn ($q) => $q->whereDate('tanggal_diterima', '>=', $dari))
            ->when($sampai = $request->query('sampai_tanggal'), fn ($q) => $q->whereDate('tanggal_diterima', '<=', $sampai));
    }

    private function queryOutgoing(Request $request)
    {
        return OutgoingLetter::with('creator')
            ->orderBy('tanggal_surat')
            ->orderBy('nomor_agenda')
            ->when($dari = $request->query('dari_tanggal'), fn ($q) => $q->whereDate('tanggal_surat', '>=', $dari))
            ->when($sampai = $request->query('sampai_tanggal'), fn ($q) => $q->whereDate('tanggal_surat', '<=', $sampai));
    }

    private function incomingRow(IncomingLetter $letter): array
    {
        return [
            'nomor_agenda' => $letter->nomor_agenda,
            'kode' => $letter->kode_klasifikasi,
            'isi_ringkas' => $letter->perihal ?: $letter->isi_ringkas,
            'asal_surat' => $letter->pengirim,
            'nomor_surat' => $letter->nomor_surat,
            'tanggal_surat' => $letter->tanggal_surat?->format('Y-m-d'),
            'tanggal_diterima' => $letter->tanggal_diterima?->format('Y-m-d'),
            'penerima' => $letter->creator?->name,
        ];
    }

    private function outgoingRow(OutgoingLetter $letter): array
    {
        return [
            'nomor_agenda' => $letter->nomor_agenda,
            'kode' => $letter->kode_klasifikasi,
            'isi_ringkas' => $letter->perihal,
            'tujuan' => $letter->tujuan,
            'nomor_surat' => $letter->nomor_surat,
            'tanggal_surat' => $letter->tanggal_surat?->format('Y-m-d'),
        ];
    }

    private function renderPdf(string $type, $letters, array $filters)
    {
        $html = view('exports.buku-agenda-pdf', [
            'type' => $type,
            'letters' => $letters,
            'dari' => $filters['dari_tanggal'] ?? null,
            'sampai' => $filters['sampai_tanggal'] ?? null,
            'logoDataUri' => $this->logoDataUri(),
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $label = $type === 'masuk' ? 'surat-masuk' : 'surat-keluar';
        $filename = 'buku-agenda-'.$label.'-'.now()->format('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }
}
