<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOutgoingLetterRequest;
use App\Http\Requests\UpdateOutgoingLetterRequest;
use App\Models\ArchiveClassification;
use App\Models\OutgoingLetter;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class OutgoingLetterController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    private function defaultPerihal(?string $isiSurat): string
    {
        if (filled($isiSurat)) {
            return mb_substr($isiSurat, 0, 255);
        }

        return 'Surat Keluar';
    }

    private function storedFileName(UploadedFile $file, OutgoingLetter $letter): string
    {
        $extension = $file->getClientOriginalExtension();
        $base = 'outgoing-'.now()->format('Ymd_His');

        if (preg_match('/^SK\/(\d{4})\/(\d+)$/', $letter->nomor_agenda ?? '', $m)) {
            $base = $m[1].'-B-'.$m[2];
        }

        $directory = 'outgoing-letters/'.$letter->id;
        $name = $base.($extension ? '.'.$extension : '');
        $counter = 1;

        while (Storage::disk('local')->exists($directory.'/'.$name)) {
            $name = $base.'-'.$counter.($extension ? '.'.$extension : '');
            $counter++;
        }

        return $name;
    }

    public function index()
    {
        $query = OutgoingLetter::select(['id', 'nomor_agenda', 'nomor_surat', 'tanggal_surat', 'perihal', 'tujuan', 'kode_klasifikasi', 'kode_unit_pengirim', 'status', 'created_by', 'created_at'])
            ->with([
                'classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']),
                'unitPengirim' => fn ($q) => $q->select(['kode_unit', 'nama_unit']),
                'creator' => fn ($q) => $q->select(['id', 'name']),
                'files' => fn ($q) => $q->select(['id', 'outgoing_letter_id', 'nama_file']),
            ]);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('perihal', 'like', "%{$search}%")
                    ->orWhere('tujuan', 'like', "%{$search}%")
                    ->orWhere('nomor_agenda', 'like', "%{$search}%")
                    ->orWhere('nomor_surat', 'like', "%{$search}%");
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        if ($kode_unit = request('kode_unit_pengirim')) {
            $query->where('kode_unit_pengirim', $kode_unit);
        }

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }

        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        $letters = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = OutgoingLetter::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as sent,
            sum(case when date(created_at) = ? then 1 else 0 end) as today,
            sum(case when created_at >= ? then 1 else 0 end) as month
        ', [
            LetterStatus::Sent->value,
            today()->toDateString(),
            now()->startOfMonth(),
        ])->first();

        return Inertia::render('admin/outgoing-letters/index', [
            'letters' => $letters,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status', 'kode_unit_pengirim', 'dari_tanggal', 'sampai_tanggal']),
            'units' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/outgoing-letters/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
            'nomor_agenda' => OutgoingLetter::previewAgendaNumber(),
        ]);
    }

    public function store(StoreOutgoingLetterRequest $request)
    {
        $data = $request->validated();
        $data['perihal'] = $data['perihal'] ?? $this->defaultPerihal($data['isi_surat'] ?? null);
        $data['tingkat_keamanan'] = $data['tingkat_keamanan'] ?? 'terbuka';
        $data['sifat'] = $data['sifat'] ?? 'biasa';
        $data['jenis_naskah'] = $data['jenis_naskah'] ?? 'surat';
        $data['status'] = LetterStatus::Sent->value;
        $data['sent_at'] = now();

        if (empty($data['nomor_surat'])) {
            $data['nomor_surat'] = DB::transaction(function () {
                $last = OutgoingLetter::whereYear('created_at', now()->year)
                    ->lockForUpdate()
                    ->count();

                return 'SK/'.now()->format('Y').'/'.str_pad($last + 1, 4, '0', STR_PAD_LEFT);
            });
        }

        $letter = OutgoingLetter::create(array_merge(
            $data,
            ['created_by' => auth()->id()]
        ));

        if ($request->hasFile('files')) {
            $request->validate([
                'files' => 'array|max:10',
                'files.*' => 'file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:20480',
            ]);
            foreach ($request->file('files') as $uploadedFile) {
                $storedName = $this->storedFileName($uploadedFile, $letter);
                $filePath = $uploadedFile->storeAs('outgoing-letters/'.$letter->id, $storedName);

                $letter->files()->create([
                    'nama_file' => $storedName,
                    'file_path' => $filePath,
                    'mime_type' => $uploadedFile->getMimeType(),
                    'file_size' => $uploadedFile->getSize(),
                    'original_name' => $uploadedFile->getClientOriginalName(),
                    'uploaded_by' => auth()->id(),
                ]);
            }
        }

        $this->activityLog->log('create', 'outgoing_letters', $letter);

        return redirect()->route('admin.outgoing-letters.index')
            ->with('success', 'Surat keluar berhasil dibuat');
    }

    public function show(OutgoingLetter $outgoingLetter)
    {
        $outgoingLetter->load([
            'classification', 'unitPengirim', 'creator', 'reviewer', 'approver', 'signer',
            'files',
            'activityLogs' => fn ($q) => $q->with('user')->latest(),
        ]);

        return Inertia::render('admin/outgoing-letters/show', [
            'letter' => $outgoingLetter,
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function edit(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('update', $outgoingLetter);

        return Inertia::render('admin/outgoing-letters/edit', [
            'letter' => $outgoingLetter->load('files'),
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function update(UpdateOutgoingLetterRequest $request, OutgoingLetter $outgoingLetter)
    {
        $this->authorize('update', $outgoingLetter);

        $data = $request->validated();
        $data['perihal'] = $data['perihal'] ?? $this->defaultPerihal($data['isi_surat'] ?? null);
        $outgoingLetter->update($data);

        if ($request->hasFile('files')) {
            $request->validate([
                'files' => 'array|max:10',
                'files.*' => 'file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:20480',
            ]);
            foreach ($request->file('files') as $uploadedFile) {
                $storedName = $this->storedFileName($uploadedFile, $outgoingLetter);
                $filePath = $uploadedFile->storeAs('outgoing-letters/'.$outgoingLetter->id, $storedName);

                $outgoingLetter->files()->create([
                    'nama_file' => $storedName,
                    'file_path' => $filePath,
                    'mime_type' => $uploadedFile->getMimeType(),
                    'file_size' => $uploadedFile->getSize(),
                    'original_name' => $uploadedFile->getClientOriginalName(),
                    'uploaded_by' => auth()->id(),
                ]);
            }
        }

        $this->activityLog->log('update', 'outgoing_letters', $outgoingLetter);

        return redirect()->route('admin.outgoing-letters.index')
            ->with('success', 'Surat keluar berhasil diperbarui');
    }

    public function destroy(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('delete', $outgoingLetter);
        $outgoingLetter->delete();
        $this->activityLog->log('delete', 'outgoing_letters', $outgoingLetter);

        return redirect()->route('admin.outgoing-letters.index')
            ->with('success', 'Surat keluar berhasil dihapus');
    }

    public function review(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('review', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Review->value,
            'reviewed_by' => auth()->id(),
        ]);
        $this->activityLog->log('review', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat masuk review');
    }

    public function approve(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('approve', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Approval->value,
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);
        $this->activityLog->log('approve', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah disetujui');
    }

    public function sign(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('sign', $outgoingLetter);

        $data = [
            'status' => LetterStatus::Signed->value,
            'signed_by' => auth()->id(),
            'signed_at' => now(),
        ];

        if (empty($outgoingLetter->nomor_surat)) {
            $data['nomor_surat'] = DB::transaction(function () {
                $last = OutgoingLetter::whereYear('created_at', now()->year)
                    ->lockForUpdate()
                    ->count();

                return 'SK/'.now()->format('Y').'/'.str_pad($last + 1, 4, '0', STR_PAD_LEFT);
            });
        }

        $outgoingLetter->update($data);
        $this->activityLog->log('sign', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah ditandatangani');
    }

    public function send(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('send', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Sent->value,
            'sent_at' => now(),
        ]);
        $this->activityLog->log('send', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah dikirim');
    }

    public function downloadFile(OutgoingLetter $outgoingLetter, $fileId)
    {
        $this->authorize('view', $outgoingLetter);

        $file = $outgoingLetter->files()->findOrFail($fileId);

        return Storage::disk('local')->download($file->file_path, $file->nama_file);
    }

    public function previewFile(OutgoingLetter $outgoingLetter, $fileId)
    {
        $this->authorize('view', $outgoingLetter);

        $file = $outgoingLetter->files()->findOrFail($fileId);

        if (! $file->file_path || ! Storage::disk('local')->exists($file->file_path)) {
            abort(404, 'File tidak ditemukan');
        }

        return Storage::disk('local')->response($file->file_path, $file->nama_file);
    }

    public function storeFile(Request $request, OutgoingLetter $outgoingLetter)
    {
        $this->authorize('update', $outgoingLetter);

        $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:20480'],
        ]);

        $uploadedFile = $request->file('file');
        $storedName = $this->storedFileName($uploadedFile, $outgoingLetter);
        $filePath = $uploadedFile->storeAs('outgoing-letters/'.$outgoingLetter->id, $storedName);

        $outgoingLetter->files()->create([
            'nama_file' => $storedName,
            'file_path' => $filePath,
            'mime_type' => $uploadedFile->getMimeType(),
            'file_size' => $uploadedFile->getSize(),
            'original_name' => $uploadedFile->getClientOriginalName(),
            'uploaded_by' => auth()->id(),
        ]);

        return back()->with('success', 'File berhasil diupload');
    }

    public function exportPdf()
    {
        $query = OutgoingLetter::with(['classification', 'unitPengirim', 'creator']);

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }
        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        $letters = $query->orderBy('tanggal_surat', 'asc')->get();

        $html = view('exports.outgoing-letters-pdf', [
            'letters' => $letters,
            'dari' => request('dari_tanggal'),
            'sampai' => request('sampai_tanggal'),
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $filename = 'buku-agenda-surat-keluar-'.now()->format('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function exportExcel()
    {
        $query = OutgoingLetter::with(['classification', 'unitPengirim', 'creator']);

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }
        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        $letters = $query->orderBy('tanggal_surat', 'asc')->get();

        $filename = 'buku-agenda-surat-keluar-'.now()->format('Y-m-d').'.xlsx';
        $tempPath = storage_path('app/temp/'.$filename);

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues([
            'No. Surat', 'Tanggal Surat', 'Perihal', 'Tujuan',
            'Jenis Naskah', 'Sifat', 'Klasifikasi', 'Unit Pengirim',
            'Tingkat Keamanan', 'Tembusan', 'Status',
        ], $headerStyle));

        foreach ($letters as $letter) {
            $writer->addRow(Row::fromValues([
                $letter->nomor_surat ?? '-',
                $letter->tanggal_surat?->format('d-m-Y'),
                $letter->perihal,
                $letter->tujuan,
                str_replace('_', ' ', $letter->jenis_naskah),
                str_replace('_', ' ', $letter->sifat),
                $letter->classification?->nama_klasifikasi ?? '-',
                $letter->unitPengirim?->nama_unit ?? '-',
                $letter->tingkat_keamanan,
                $letter->tembusan ?? '-',
                $letter->status,
            ]));
        }

        $writer->close();

        return response()->download($tempPath, $filename)->deleteFileAfterSend(true);
    }
}
