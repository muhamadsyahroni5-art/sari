<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\DispositionStatus;
use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreIncomingLetterRequest;
use App\Http\Requests\UpdateIncomingLetterRequest;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\Disposition;
use App\Models\IncomingLetter;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\Unit;
use App\Services\ActivityLogService;
use App\Services\ArchivePemberkasanService;
use App\Services\NotificationService;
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

class IncomingLetterController extends Controller
{
    use Concerns\UsesInstitutionLogo;

    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
        private readonly ArchivePemberkasanService $pemberkasan,
    ) {}

    private function defaultPerihal(?string $isiRingkas): string
    {
        if (filled($isiRingkas)) {
            return mb_substr($isiRingkas, 0, 255);
        }

        return 'Surat Masuk';
    }

    private function storedFileName(UploadedFile $file, IncomingLetter $letter): string
    {
        $extension = $file->getClientOriginalExtension();
        $base = 'incoming-'.now()->format('Ymd_His');

        if (preg_match('/^SM\/(\d{4})\/(\d+)$/', $letter->nomor_agenda ?? '', $m)) {
            $base = $m[1].'-M-'.$m[2];
        }

        $directory = 'incoming-letters/'.$letter->id;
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
        $query = IncomingLetter::select(['id', 'nomor_agenda', 'nomor_surat', 'tanggal_surat', 'pengirim', 'perihal', 'kode_klasifikasi', 'kode_unit_tujuan', 'status', 'created_by', 'created_at'])
            ->with([
                'classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']),
                'unitTujuan' => fn ($q) => $q->select(['kode_unit', 'nama_unit']),
                'creator' => fn ($q) => $q->select(['id', 'name']),
                'files' => fn ($q) => $q->select(['id', 'incoming_letter_id', 'nama_file']),
            ]);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_surat', 'like', "%{$search}%")
                    ->orWhere('perihal', 'like', "%{$search}%")
                    ->orWhere('pengirim', 'like', "%{$search}%")
                    ->orWhere('nomor_agenda', 'like', "%{$search}%");
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }

        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        if ($kode_unit = request('kode_unit_tujuan')) {
            $query->where('kode_unit_tujuan', $kode_unit);
        }

        $letters = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = IncomingLetter::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as menunggu,
            sum(case when status = ? then 1 else 0 end) as diverifikasi,
            sum(case when status = ? or status = ? or status = ? then 1 else 0 end) as diproses
        ', [
            LetterStatus::Draft->value,
            LetterStatus::Verified->value,
            LetterStatus::Disposition->value,
            LetterStatus::Review->value,
            LetterStatus::Approval->value,
        ])->first();

        return Inertia::render('admin/incoming-letters/index', [
            'letters' => $letters,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status', 'dari_tanggal', 'sampai_tanggal', 'kode_unit_tujuan']),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/incoming-letters/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
            'nomor_agenda' => IncomingLetter::previewAgendaNumber(),
        ]);
    }

    public function store(StoreIncomingLetterRequest $request)
    {
        $data = $request->validated();
        $data['perihal'] = $data['perihal'] ?? $this->defaultPerihal($data['isi_ringkas'] ?? null);
        $data['tanggal_diterima'] = $data['tanggal_diterima'] ?? now()->toDateString();

        $letter = IncomingLetter::create(array_merge(
            $data,
            [
                'created_by' => auth()->id(),
                'status' => LetterStatus::Verified->value,
                'verified_by' => auth()->id(),
                'verified_at' => now(),
            ]
        ));

        if ($request->hasFile('files')) {
            $request->validate([
                'files' => 'array|max:10',
                'files.*' => 'file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:20480',
            ]);
            foreach ($request->file('files') as $uploadedFile) {
                $storedName = $this->storedFileName($uploadedFile, $letter);
                $filePath = $uploadedFile->storeAs('incoming-letters/'.$letter->id, $storedName);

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

        $this->activityLog->log('create', 'incoming_letters', $letter);
        $this->notification->letterCreated($letter);

        if ($request->boolean('langsung_arsip')) {
            $scheduleId = RetentionSchedule::where('is_active', true)
                ->where('kode_klasifikasi', $letter->kode_klasifikasi)
                ->value('id');

            $archive = DB::transaction(fn () => $this->createArchiveFromLetter($letter, $scheduleId));
            $this->activityLog->log('archive', 'incoming_letters', $letter, 'Surat '.$letter->nomor_agenda.' dijadikan arsip');

            return redirect()->route('admin.incoming-letters.index')
                ->with('success', 'Surat masuk berhasil dicatat dan dijadikan arsip '.$archive->nomor_arsip);
        }

        return redirect()->route('admin.incoming-letters.index')
            ->with('success', 'Surat masuk berhasil dicatat');
    }

    public function show(IncomingLetter $incomingLetter)
    {
        $incomingLetter->load([
            'classification', 'unitTujuan', 'creator', 'verifier',
            'files', 'dispositions.dariUser', 'dispositions.kepadaUnit',
            'activityLogs' => fn ($q) => $q->with('user')->latest(),
        ]);

        return Inertia::render('admin/incoming-letters/show', [
            'letter' => $incomingLetter,
            'units' => Unit::where('status', 'aktif')->get(),
            'retentionSchedules' => RetentionSchedule::where('is_active', true)
                ->where('kode_klasifikasi', $incomingLetter->kode_klasifikasi)
                ->get(['id', 'jenis_arsip', 'retensi_aktif_tahun', 'retensi_inaktif_tahun']),
        ]);
    }

    public function edit(IncomingLetter $incomingLetter)
    {
        $this->authorize('update', $incomingLetter);

        return Inertia::render('admin/incoming-letters/edit', [
            'letter' => $incomingLetter->load('files'),
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function update(UpdateIncomingLetterRequest $request, IncomingLetter $incomingLetter)
    {
        $this->authorize('update', $incomingLetter);

        $data = $request->validated();
        $data['perihal'] = $data['perihal'] ?? $this->defaultPerihal($data['isi_ringkas'] ?? null);

        $incomingLetter->update($data);

        if ($request->hasFile('files')) {
            $request->validate([
                'files' => 'array|max:10',
                'files.*' => 'file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:20480',
            ]);
            foreach ($request->file('files') as $uploadedFile) {
                $storedName = $this->storedFileName($uploadedFile, $incomingLetter);
                $filePath = $uploadedFile->storeAs('incoming-letters/'.$incomingLetter->id, $storedName);

                $incomingLetter->files()->create([
                    'nama_file' => $storedName,
                    'file_path' => $filePath,
                    'mime_type' => $uploadedFile->getMimeType(),
                    'file_size' => $uploadedFile->getSize(),
                    'original_name' => $uploadedFile->getClientOriginalName(),
                    'uploaded_by' => auth()->id(),
                ]);
            }
        }

        $this->activityLog->log('update', 'incoming_letters', $incomingLetter);

        return redirect()->route('admin.incoming-letters.index')
            ->with('success', 'Surat masuk berhasil diperbarui');
    }

    public function destroy(IncomingLetter $incomingLetter)
    {
        $this->authorize('delete', $incomingLetter);
        $incomingLetter->delete();
        $this->activityLog->log('delete', 'incoming_letters', $incomingLetter);

        return redirect()->route('admin.incoming-letters.index')
            ->with('success', 'Surat masuk berhasil dihapus');
    }

    public function verify(IncomingLetter $incomingLetter)
    {
        $this->authorize('verify', $incomingLetter);

        $incomingLetter->update([
            'status' => LetterStatus::Verified->value,
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        $this->activityLog->log('verify', 'incoming_letters', $incomingLetter);
        $this->notification->letterVerified($incomingLetter);

        return back()->with('success', 'Surat masuk diverifikasi');
    }

    public function archive(Request $request, IncomingLetter $incomingLetter)
    {
        $this->authorize('update', $incomingLetter);

        if ($incomingLetter->archive_id) {
            return back()->with('error', 'Surat sudah dijadikan arsip.');
        }

        $validated = $request->validate([
            'retention_schedule_id' => ['nullable', 'exists:retention_schedules,id'],
        ]);

        $archive = DB::transaction(fn () => $this->createArchiveFromLetter($incomingLetter, $validated['retention_schedule_id'] ?? null));

        $this->activityLog->log('archive', 'incoming_letters', $incomingLetter, 'Surat '.$incomingLetter->nomor_agenda.' dijadikan arsip');

        return back()->with('success', 'Surat berhasil dijadikan arsip '.$archive->nomor_arsip);
    }

    private function createArchiveFromLetter(IncomingLetter $incomingLetter, ?int $retentionScheduleId): Archive
    {
        $tahun = $incomingLetter->tanggal_surat?->year ?? now()->year;
        $schedule = $retentionScheduleId
            ? RetentionSchedule::whereKey($retentionScheduleId)
                ->where('kode_klasifikasi', $incomingLetter->kode_klasifikasi)
                ->first()
            : null;

        $status = $schedule?->statusForYear($tahun)?->value ?? ArchiveStatus::Active->value;

        $archiveData = [
            'kode_klasifikasi' => $incomingLetter->kode_klasifikasi,
            'judul_arsip' => $incomingLetter->perihal,
            'uraian' => $incomingLetter->isi_ringkas,
            'tahun' => $tahun,
            'kode_unit' => $incomingLetter->kode_unit_tujuan,
            'security_level_id' => SecurityLevel::idForLetter($incomingLetter->tingkat_keamanan),
            'status' => $status,
            'retention_schedule_id' => $schedule?->id,
            'kategori_arsip' => 'biasa',
            'jumlah_berkas' => 1,
            'satuan' => 'berkas',
            'keterangan' => 'Arsip dari surat masuk '.$incomingLetter->nomor_agenda,
            'created_by' => auth()->id(),
        ];

        $berkas = $this->pemberkasan->findOrCreateFromLetterData($archiveData, auth()->id());

        $archive = Archive::create(array_merge($archiveData, [
            'berkas_id' => $berkas->id,
            'storage_location_id' => $berkas->storage_location_id,
            'retention_schedule_id' => $berkas->retention_schedule_id ?? $schedule?->id,
        ]));

        $incomingLetter->loadMissing('files');

        foreach ($incomingLetter->files->values() as $urutan => $file) {
            $archive->files()->create([
                'nama_file' => $file->nama_file,
                'file_path' => $file->file_path,
                'mime_type' => $file->mime_type,
                'file_size' => $file->file_size,
                'original_name' => $file->original_name,
                'disk' => config('filesystems.default'),
                'is_primary' => $urutan === 0,
                'urutan' => $urutan,
                'uploaded_by' => $file->uploaded_by,
            ]);
        }

        $incomingLetter->update([
            'archive_id' => $archive->id,
            'status' => LetterStatus::Archived->value,
        ]);

        return $archive;
    }

    public function storeDisposition(Request $request, IncomingLetter $incomingLetter)
    {
        $this->authorize('create', Disposition::class);

        $validated = $request->validate([
            'kepada_kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'catatan_instruksi' => ['nullable', 'string'],
            'deadline_tindak_lanjut' => ['nullable', 'date'],
        ]);

        $disposition = DB::transaction(function () use ($incomingLetter, $validated) {
            $lastNumber = Disposition::whereYear('created_at', now()->year)
                ->lockForUpdate()
                ->count();

            return $incomingLetter->dispositions()->create([
                'kepada_kode_unit' => $validated['kepada_kode_unit'],
                'dari_user_id' => auth()->id(),
                'status' => DispositionStatus::New->value,
                'nomor_disposisi' => 'DP/'.now()->format('Y').'/'.str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT),
                'jenis_instruksi' => 'disposisi',
                'catatan_instruksi' => $validated['catatan_instruksi'] ?? '',
                'deadline_tindak_lanjut' => $validated['deadline_tindak_lanjut'] ?? null,
            ]);
        });
        $this->activityLog->log('create', 'dispositions', $disposition);

        if ($incomingLetter->status === LetterStatus::Verified) {
            $incomingLetter->update(['status' => LetterStatus::Disposition]);
        }

        return back()->with('success', 'Disposisi berhasil dikirim');
    }

    public function downloadFile(IncomingLetter $incomingLetter, $fileId)
    {
        $this->authorize('view', $incomingLetter);

        $file = $incomingLetter->files()->findOrFail($fileId);

        return Storage::disk('local')->download($file->file_path, $file->nama_file);
    }

    public function previewFile(IncomingLetter $incomingLetter, $fileId)
    {
        $this->authorize('view', $incomingLetter);

        $file = $incomingLetter->files()->findOrFail($fileId);

        if (! $file->file_path || ! Storage::disk('local')->exists($file->file_path)) {
            abort(404, 'File tidak ditemukan');
        }

        return Storage::disk('local')->response($file->file_path, $file->nama_file);
    }

    public function storeFile(Request $request, IncomingLetter $incomingLetter)
    {
        $this->authorize('update', $incomingLetter);

        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:20480'],
        ]);

        $uploadedFile = $request->file('file');
        $storedName = $this->storedFileName($uploadedFile, $incomingLetter);
        $filePath = $uploadedFile->storeAs('incoming-letters/'.$incomingLetter->id, $storedName);

        $incomingLetter->files()->create([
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
        $query = IncomingLetter::with(['classification', 'unitTujuan', 'creator']);

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }
        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        $letters = $query->orderBy('tanggal_surat', 'asc')->get();

        $html = view('exports.incoming-letters-pdf', [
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

        $filename = 'buku-agenda-'.now()->format('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function exportReceipt(IncomingLetter $incomingLetter)
    {
        $this->authorize('view', $incomingLetter);

        $incomingLetter->load('classification', 'unitTujuan');

        $html = view('exports.incoming-letter-receipt', [
            'letter' => $incomingLetter,
            'logoDataUri' => $this->logoDataUri(),
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'tanda-terima-'.$incomingLetter->nomor_agenda.'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function exportDisposisi(IncomingLetter $incomingLetter)
    {
        $this->authorize('view', $incomingLetter);

        $incomingLetter->load([
            'classification',
            'unitTujuan',
            'dispositions' => fn ($q) => $q->with(['kepadaUnit', 'units']),
        ]);

        $html = view('exports.lembar-disposisi', [
            'letter' => $incomingLetter,
            'units' => Unit::where('status', 'aktif')
                ->where('kode_unit', '!=', 'UK-010')
                ->orderBy('kode_unit')
                ->get(),
            'logoDataUri' => $this->logoDataUri(),
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'lembar-disposisi-'.$incomingLetter->nomor_agenda.'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function exportExcel()
    {
        $query = IncomingLetter::with(['classification', 'unitTujuan', 'creator']);

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('tanggal_surat', '>=', $dari);
        }
        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('tanggal_surat', '<=', $sampai);
        }

        $letters = $query->orderBy('tanggal_surat', 'asc')->get();

        $filename = 'buku-agenda-'.now()->format('Y-m-d').'.xlsx';
        $tempPath = tempnam(sys_get_temp_dir(), 'agenda-');

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues([
            'No. Agenda', 'No. Surat', 'Tanggal Surat', 'Tanggal Diterima',
            'Pengirim', 'Perihal', 'Klasifikasi', 'Unit Tujuan',
            'Tingkat Keamanan', 'Sifat', 'Status',
        ], $headerStyle));

        foreach ($letters as $letter) {
            $writer->addRow(Row::fromValues([
                $letter->nomor_agenda,
                $letter->nomor_surat,
                $letter->tanggal_surat?->format('d-m-Y'),
                $letter->tanggal_diterima?->format('d-m-Y'),
                $letter->pengirim,
                $letter->perihal,
                $letter->classification?->nama_klasifikasi ?? '-',
                $letter->unitTujuan?->nama_unit ?? '-',
                $letter->tingkat_keamanan,
                $letter->sifat,
                $letter->status?->value ?? '-',
            ]));
        }

        $writer->close();

        return response()->download($tempPath, $filename)->deleteFileAfterSend(true);
    }
}
