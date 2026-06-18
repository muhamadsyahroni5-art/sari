<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVitalArchiveRegisterRequest;
use App\Http\Requests\UpdateVitalArchiveRegisterRequest;
use App\Models\Archive;
use App\Models\Unit;
use App\Models\VitalArchiveRegister;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class VitalArchiveController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', VitalArchiveRegister::class);

        $query = VitalArchiveRegister::with(['archive.classification', 'archive.unit', 'archive.securityLevel', 'verifier']);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_register', 'like', "%{$search}%")
                    ->orWhere('jenis_item_series', 'like', "%{$search}%")
                    ->orWhere('unit_pengolah', 'like', "%{$search}%")
                    ->orWhere('status_hukum', 'like', "%{$search}%")
                    ->orWhereHas('archive', fn ($q) => $q->where('judul_arsip', 'like', "%{$search}%"));
            });
        }

        if ($verified = $request->get('verified')) {
            if ($verified === 'yes') {
                $query->whereNotNull('verified_at');
            } elseif ($verified === 'no') {
                $query->whereNull('verified_at');
            }
        }

        $registers = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = [
            'total' => VitalArchiveRegister::count(),
            'verified' => VitalArchiveRegister::whereNotNull('verified_at')->count(),
            'pending' => VitalArchiveRegister::whereNull('verified_at')->count(),
            'need_evaluation' => VitalArchiveRegister::whereNotNull('verified_at')
                ->whereDate('tgl_evaluasi_berikutnya', '<=', now())
                ->count(),
        ];

        return Inertia::render('admin/vital-archives/index', [
            'registers' => $registers,
            'filters' => $request->only(['search', 'verified']),
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        $this->authorize('create', VitalArchiveRegister::class);

        $archives = Archive::with(['classification', 'unit'])
            ->where('status', ArchiveStatus::Active)
            ->whereDoesntHave('vitalRegister')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'nomor_arsip' => $a->nomor_arsip,
                'judul_arsip' => $a->judul_arsip,
                'klasifikasi' => $a->classification?->nama_klasifikasi,
                'unit' => $a->unit?->nama_unit,
            ]);

        $lastUrut = (int) VitalArchiveRegister::max('nomor_urut') + 1;

        $userUnit = auth()->user()->unit;

        return Inertia::render('admin/vital-archives/create', [
            'archives' => $archives,
            'lastUrut' => $lastUrut,
            'unitsList' => Unit::where('status', true)->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
        ]);
    }

    public function store(StoreVitalArchiveRegisterRequest $request)
    {
        $this->authorize('create', VitalArchiveRegister::class);

        $data = $request->validated();

        if ($unit = auth()->user()->unit) {
            $data['unit_pengolah'] = $unit->kode_unit;
        }

        $data['nomor_register'] = 'VR-'.date('Y').'-'.str_pad((string) VitalArchiveRegister::max('id') + 1, 5, '0', STR_PAD_LEFT);
        $data['created_by'] = auth()->id();

        $register = DB::transaction(function () use ($data) {
            $register = VitalArchiveRegister::create($data);

            $archive = Archive::find($data['archive_id']);
            $archive->update([
                'status' => ArchiveStatus::Vital,
                'kriteria_vital' => ['tidak_tergantikan', 'nilai_guna_kesaksian'],
                'tgl_penetapan_vital' => now()->toDateString(),
            ]);

            $this->activityLog->log(
                action: 'created',
                module: 'vital_archives',
                subject: $register,
                description: 'Registrasi arsip vital: '.($archive->judul_arsip ?? ''),
                newValues: $data,
            );

            return $register;
        });

        return redirect()->route('admin.vital-archives.show', $register)
            ->with('success', 'Registrasi arsip vital berhasil dibuat.');
    }

    public function show(VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('view', $vitalArchiveRegister);

        $register = $vitalArchiveRegister->load(['archive.classification', 'archive.unit', 'archive.securityLevel',
            'archive.retentionSchedule', 'archive.files', 'verifier', 'creator']);

        return Inertia::render('admin/vital-archives/show', [
            'register' => $register,
        ]);
    }

    public function edit(VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('update', $vitalArchiveRegister);

        $userUnit = auth()->user()->unit;

        return Inertia::render('admin/vital-archives/edit', [
            'register' => $vitalArchiveRegister->load('archive'),
            'unitsList' => Unit::where('status', true)->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
        ]);
    }

    public function update(UpdateVitalArchiveRegisterRequest $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('update', $vitalArchiveRegister);

        $data = $request->validated();

        if ($unit = auth()->user()->unit) {
            $data['unit_pengolah'] = $unit->kode_unit;
        }

        $oldValues = $vitalArchiveRegister->toArray();
        $vitalArchiveRegister->update($data);

        $this->activityLog->log(
            action: 'updated',
            module: 'vital_archives',
            subject: $vitalArchiveRegister,
            description: 'Update registrasi arsip vital',
            oldValues: $oldValues,
            newValues: $vitalArchiveRegister->toArray(),
        );

        return redirect()->route('admin.vital-archives.show', $vitalArchiveRegister)
            ->with('success', 'Registrasi arsip vital berhasil diupdate.');
    }

    public function destroy(VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('delete', $vitalArchiveRegister);

        DB::transaction(function () use ($vitalArchiveRegister) {
            $archive = $vitalArchiveRegister->archive;
            $vitalArchiveRegister->delete();

            $archive->update([
                'status' => ArchiveStatus::Active,
                'kriteria_vital' => null,
                'tgl_penetapan_vital' => null,
                'dasar_penetapan_vital' => null,
            ]);

            $this->activityLog->log(
                action: 'deleted',
                module: 'vital_archives',
                subject: $vitalArchiveRegister,
                description: 'Hapus registrasi arsip vital',
            );
        });

        return redirect()->route('admin.vital-archives.index')
            ->with('success', 'Registrasi arsip vital berhasil dihapus.');
    }

    public function verify(Request $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('verify', $vitalArchiveRegister);

        $request->validate(['dasar_penetapan_vital' => 'required|string|max:255']);

        DB::transaction(function () use ($request, $vitalArchiveRegister) {
            $vitalArchiveRegister->update([
                'verified_by' => auth()->id(),
                'verified_at' => now(),
            ]);

            $vitalArchiveRegister->archive->update([
                'dasar_penetapan_vital' => $request->dasar_penetapan_vital,
                'tgl_review_vital_berikutnya' => now()->addYear()->toDateString(),
            ]);

            $this->activityLog->log(
                action: 'verified',
                module: 'vital_archives',
                subject: $vitalArchiveRegister,
                description: 'Verifikasi arsip vital: '.($vitalArchiveRegister->archive->judul_arsip ?? ''),
            );
        });

        return back()->with('success', 'Arsip vital berhasil diverifikasi.');
    }

    public function protection(Request $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('protection', $vitalArchiveRegister);

        $data = $request->validate([
            'is_duplikasi' => 'boolean',
            'is_dispersal' => 'boolean',
            'is_digitalisasi' => 'boolean',
            'tingkat_keamanan_tambahan' => 'nullable|string|max:100',
        ]);

        $vitalArchiveRegister->update($data);

        $this->activityLog->log(
            action: 'protection_updated',
            module: 'vital_archives',
            subject: $vitalArchiveRegister,
            description: 'Update perlindungan arsip vital',
            newValues: $data,
        );

        return back()->with('success', 'Data perlindungan berhasil diupdate.');
    }

    public function recovery(Request $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('recovery', $vitalArchiveRegister);

        $data = $request->validate([
            'prioritas_recovery' => 'nullable|string',
            'rencana_penyelamatan' => 'nullable|string',
        ]);

        $vitalArchiveRegister->update($data);

        $this->activityLog->log(
            action: 'recovery_updated',
            module: 'vital_archives',
            subject: $vitalArchiveRegister,
            description: 'Update rencana penyelamatan arsip vital',
            newValues: $data,
        );

        return back()->with('success', 'Rencana penyelamatan berhasil diupdate.');
    }

    public function evaluate(Request $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('evaluate', $vitalArchiveRegister);

        $data = $request->validate([
            'catatan' => 'nullable|string',
            'tgl_evaluasi_berikutnya' => 'required|date|after:today',
        ]);

        $vitalArchiveRegister->update([
            'tgl_evaluasi_terakhir' => now()->toDateString(),
            'tgl_evaluasi_berikutnya' => $data['tgl_evaluasi_berikutnya'],
            'catatan' => $data['catatan'] ?? $vitalArchiveRegister->catatan,
        ]);

        $this->activityLog->log(
            action: 'evaluated',
            module: 'vital_archives',
            subject: $vitalArchiveRegister,
            description: 'Evaluasi arsip vital',
            newValues: $data,
        );

        return back()->with('success', 'Evaluasi arsip vital berhasil dicatat.');
    }

    public function exportPdf(Request $request)
    {
        $this->authorize('viewAny', VitalArchiveRegister::class);

        $registers = VitalArchiveRegister::with(['archive', 'verifier'])
            ->orderBy('unit_pengolah')
            ->orderBy('nomor_urut')
            ->get();

        $pdf = app('dompdf.wrapper');
        $pdf->loadView('exports.vital-archives', compact('registers'));
        $pdf->setPaper('A4', 'landscape');

        return $pdf->stream('daftar-arsip-vital-'.date('Y-m-d').'.pdf');
    }

    public function exportExcel(Request $request)
    {
        $this->authorize('viewAny', VitalArchiveRegister::class);

        $registers = VitalArchiveRegister::with(['archive', 'verifier'])
            ->orderBy('unit_pengolah')
            ->orderBy('nomor_urut')
            ->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="daftar-arsip-vital-'.date('Y-m-d').'.csv"',
        ];

        $callback = function () use ($registers) {
            $file = fopen('php://output', 'w');
            fwrite($file, "\xEF\xBB\xBF");
            fputcsv($file, ['No', 'Unit Pengolah', 'Nomor Urut', 'Jenis/Item Series', 'Media Simpan', 'Volume', 'Periode/Kurun Waktu', 'Jangka Simpan', 'Status Hukum', 'Lokasi Simpan', 'Sarana Simpan', 'Metode Perlindungan', 'Keterangan']);

            foreach ($registers as $i => $r) {
                fputcsv($file, [
                    $i + 1,
                    $r->unit_pengolah,
                    $r->nomor_urut,
                    $r->jenis_item_series,
                    $r->media_simpan,
                    $r->volume,
                    ($r->kurun_waktu_awal ?: '-').' - '.($r->kurun_waktu_akhir ?: '-'),
                    $r->jangka_simpan ?: '-',
                    $r->status_hukum ?: '-',
                    $r->lokasi_fisik_register ?: '-',
                    $r->sarana_simpan ?: '-',
                    implode(', ', $r->metode_pelindungan ?? []),
                    $r->catatan ?: '-',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
