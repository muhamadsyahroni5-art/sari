<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\GuardedArchiveStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreGuardedArchiveRequest;
use App\Models\Archive;
use App\Models\GuardedArchive;
use App\Models\Unit;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Dompdf\Dompdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class GuardedArchiveController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', GuardedArchive::class);

        $query = GuardedArchive::select(['id', 'archive_id', 'nomor_register', 'kategori', 'unit_pengolah', 'status', 'created_by', 'created_at'])
            ->with(['archive' => fn ($q) => $q->select(['id', 'judul_arsip', 'kode_klasifikasi', 'kode_unit']), 'archive.classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'archive.unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'creator' => fn ($q) => $q->select(['id', 'name'])]);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_register', 'like', "%{$search}%")
                    ->orWhere('unit_pengolah', 'like', "%{$search}%")
                    ->orWhereHas('archive', fn ($q) => $q->where('judul_arsip', 'like', "%{$search}%"));
            });
        }

        if ($kategori = $request->get('kategori')) {
            $query->where('kategori', $kategori);
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $archives = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = GuardedArchive::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as identified,
            sum(case when status = ? then 1 else 0 end) as filed,
            sum(case when status = ? then 1 else 0 end) as reported,
            sum(case when status = ? then 1 else 0 end) as submitted
        ', [
            GuardedArchiveStatus::Identified->value,
            GuardedArchiveStatus::Filed->value,
            GuardedArchiveStatus::Reported->value,
            GuardedArchiveStatus::Submitted->value,
        ])->first();

        return Inertia::render('admin/guarded-archives/index', [
            'archives' => $archives,
            'filters' => $request->only(['search', 'kategori', 'status']),
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        $this->authorize('create', GuardedArchive::class);

        $archives = Archive::visibleForUser()->select(['id', 'nomor_arsip', 'judul_arsip', 'kode_klasifikasi', 'kode_unit'])
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit'])])
            ->whereDoesntHave('guardedArchive')
            ->where('status', ArchiveStatus::Active)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'nomor_arsip' => $a->nomor_arsip,
                'judul_arsip' => $a->judul_arsip,
                'klasifikasi' => $a->classification?->nama_klasifikasi,
                'unit' => $a->unit?->nama_unit,
            ]);

        $userUnit = auth()->user()->unit;

        return Inertia::render('admin/guarded-archives/create', [
            'archives' => $archives,
            'unitsList' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
        ]);
    }

    public function store(StoreGuardedArchiveRequest $request)
    {
        $this->authorize('create', GuardedArchive::class);

        $data = $request->validated();

        if ($unit = auth()->user()->unit) {
            $data['unit_pengolah'] = $unit->kode_unit;
        }

        $data['nomor_register'] = 'GA-'.date('Y').'-'.str_pad((string) ((int) GuardedArchive::max('id') + 1), 5, '0', STR_PAD_LEFT);
        $data['status'] = GuardedArchiveStatus::Identified->value;
        $data['tgl_identifikasi'] = $data['tgl_identifikasi'] ?? now()->toDateString();
        $data['created_by'] = auth()->id();

        $archive = Archive::visibleForUser()->findOrFail($data['archive_id']);
        $data['archive_id'] = $archive->id;

        $archive = DB::transaction(function () use ($data) {
            $archive = GuardedArchive::create($data);

            if ($archive->archive && $archive->archive->kategori_arsip === 'biasa') {
                $archive->archive->update(['kategori_arsip' => 'terjaga']);
            }

            $this->activityLog->log(
                action: 'created',
                module: 'guarded_archives',
                subject: $archive,
                description: 'Identifikasi arsip terjaga: '.($archive->archive->judul_arsip ?? ''),
                newValues: $data,
            );

            return $archive;
        });

        return redirect()->route('admin.guarded-archives.show', $archive)
            ->with('success', 'Identifikasi arsip terjaga berhasil dibuat.');
    }

    public function show(GuardedArchive $guardedArchive)
    {
        $this->authorize('view', $guardedArchive);

        $archive = $guardedArchive->load(['archive.classification', 'archive.unit', 'archive.files', 'creator', 'updatedBy']);

        return Inertia::render('admin/guarded-archives/show', [
            'archive' => $archive,
        ]);
    }

    public function edit(GuardedArchive $guardedArchive)
    {
        $this->authorize('update', $guardedArchive);

        $userUnit = auth()->user()->unit;

        return Inertia::render('admin/guarded-archives/edit', [
            'archive' => $guardedArchive->load('archive'),
            'unitsList' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
        ]);
    }

    public function update(Request $request, GuardedArchive $guardedArchive)
    {
        $this->authorize('update', $guardedArchive);

        $data = $request->validate([
            'kategori' => ['sometimes', 'string', 'in:kependudukan,kewilayahan,kepulauan,perbatasan,perjanjian_internasional,kontrak_karya,masalah_pemerintahan_strategis'],
            'dasar_penetapan' => ['nullable', 'string'],
            'unit_pengolah' => ['sometimes', 'string', 'max:100'],
            'keterangan' => ['nullable', 'string'],
        ]);

        if ($unit = auth()->user()->unit) {
            $data['unit_pengolah'] = $unit->kode_unit;
        }

        $guardedArchive->update($data);

        $this->activityLog->log(
            action: 'updated',
            module: 'guarded_archives',
            subject: $guardedArchive,
            description: 'Update arsip terjaga',
            newValues: $data,
        );

        return redirect()->route('admin.guarded-archives.show', $guardedArchive)
            ->with('success', 'Arsip terjaga berhasil diupdate.');
    }

    public function destroy(GuardedArchive $guardedArchive)
    {
        $this->authorize('delete', $guardedArchive);

        DB::transaction(function () use ($guardedArchive) {
            $archive = $guardedArchive->archive;
            $guardedArchive->delete();

            // Registrasi terjaga dihapus: kategori arsip kembali ke vital bila masih ada, selain itu biasa.
            if ($archive) {
                $archive->update([
                    'kategori_arsip' => $archive->vitalRegister()->exists() ? 'vital' : 'biasa',
                ]);
            }

            $this->activityLog->log(
                action: 'deleted',
                module: 'guarded_archives',
                subject: $guardedArchive,
                description: 'Hapus arsip terjaga',
            );
        });

        return redirect()->route('admin.guarded-archives.index')
            ->with('success', 'Arsip terjaga berhasil dihapus.');
    }

    public function filed(Request $request, GuardedArchive $guardedArchive)
    {
        $this->authorize('filed', $guardedArchive);

        $request->validate(['keterangan' => 'nullable|string']);

        $guardedArchive->update([
            'status' => GuardedArchiveStatus::Filed->value,
            'tgl_pemberkasan' => now()->toDateString(),
            'keterangan' => $request->keterangan ?? $guardedArchive->keterangan,
        ]);

        $this->activityLog->log(
            action: 'filed',
            module: 'guarded_archives',
            subject: $guardedArchive,
            description: 'Pemberkasan arsip terjaga selesai',
        );

        return back()->with('success', 'Status diubah menjadi Tersusun (Pemberkasan).');
    }

    public function report(Request $request, GuardedArchive $guardedArchive)
    {
        $this->authorize('report', $guardedArchive);

        $data = $request->validate([
            'dokumen_pelaporan.daftar_berkas' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
            'dokumen_pelaporan.daftar_isi_berkas' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
        ]);

        $dokumen = $guardedArchive->dokumen_pelaporan ?? [];

        if ($request->hasFile('dokumen_pelaporan.daftar_berkas')) {
            $dokumen['daftar_berkas'] = $request->file('dokumen_pelaporan.daftar_berkas')
                ->store('guarded-reports/'.$guardedArchive->id, 'public');
        }

        if ($request->hasFile('dokumen_pelaporan.daftar_isi_berkas')) {
            $dokumen['daftar_isi_berkas'] = $request->file('dokumen_pelaporan.daftar_isi_berkas')
                ->store('guarded-reports/'.$guardedArchive->id, 'public');
        }

        $guardedArchive->update([
            'status' => GuardedArchiveStatus::Reported->value,
            'tgl_pelaporan' => now()->toDateString(),
            'dokumen_pelaporan' => $dokumen,
        ]);

        $this->activityLog->log(
            action: 'reported',
            module: 'guarded_archives',
            subject: $guardedArchive,
            description: 'Pelaporan arsip terjaga',
        );

        return back()->with('success', 'Pelaporan arsip terjaga berhasil.');
    }

    public function submit(Request $request, GuardedArchive $guardedArchive)
    {
        $this->authorize('submit', $guardedArchive);

        $data = $request->validate([
            'nomor_ba_penyerahan' => 'required|string|max:100',
            'file_ba_penyerahan' => 'nullable|file|mimes:pdf|max:10240',
        ]);

        $filePath = null;
        if ($request->hasFile('file_ba_penyerahan')) {
            $filePath = $request->file('file_ba_penyerahan')
                ->store('guarded-reports/'.$guardedArchive->id, 'public');
        }

        $guardedArchive->update([
            'status' => GuardedArchiveStatus::Submitted->value,
            'tgl_penyerahan' => now()->toDateString(),
            'nomor_ba_penyerahan' => $data['nomor_ba_penyerahan'],
            'file_ba_penyerahan' => $filePath,
        ]);

        $this->activityLog->log(
            action: 'submitted',
            module: 'guarded_archives',
            subject: $guardedArchive,
            description: 'Penyerahan arsip terjaga ke ANRI',
            newValues: ['nomor_ba' => $data['nomor_ba_penyerahan']],
        );

        return back()->with('success', 'Penyerahan arsip terjaga ke ANRI berhasil dicatat.');
    }

    public function exportPdf(Request $request)
    {
        $this->authorize('viewAny', GuardedArchive::class);

        $archives = GuardedArchive::with(['archive', 'creator'])
            ->orderBy('kategori')
            ->orderBy('unit_pengolah')
            ->get();

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.guarded-archives', compact('archives'))->render());
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="daftar-arsip-terjaga-'.date('Y-m-d').'.pdf"',
        ]);
    }

    public function exportExcel(Request $request)
    {
        $this->authorize('viewAny', GuardedArchive::class);

        $archives = GuardedArchive::with(['archive'])
            ->orderBy('kategori')
            ->orderBy('unit_pengolah')
            ->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="daftar-arsip-terjaga-'.date('Y-m-d').'.csv"',
        ];

        $callback = function () use ($archives) {
            $file = fopen('php://output', 'w');
            fwrite($file, "\xEF\xBB\xBF");
            fputcsv($file, ['No', 'Kategori', 'Unit Pengolah', 'Nomor Register', 'Judul Arsip', 'Status', 'Tgl Identifikasi', 'Tgl Pemberkasan', 'Tgl Pelaporan', 'Tgl Penyerahan', 'No BA Penyerahan']);

            foreach ($archives as $i => $a) {
                fputcsv($file, [
                    $i + 1,
                    $a->kategori?->label() ?? '-',
                    $a->unit_pengolah,
                    $a->nomor_register,
                    $a->archive?->judul_arsip ?? '-',
                    $a->status?->label() ?? '-',
                    $a->tgl_identifikasi ?: '-',
                    $a->tgl_pemberkasan ?: '-',
                    $a->tgl_pelaporan ?: '-',
                    $a->tgl_penyerahan ?: '-',
                    $a->nomor_ba_penyerahan ?: '-',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
