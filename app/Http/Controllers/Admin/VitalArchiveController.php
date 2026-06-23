<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\RetentionFinalAction;
use App\Enums\VitalProtectionMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVitalArchiveRegisterRequest;
use App\Http\Requests\UpdateVitalArchiveRegisterRequest;
use App\Models\Archive;
use App\Models\Unit;
use App\Models\VitalArchiveEditRequest;
use App\Models\VitalArchiveRegister;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Dompdf\Dompdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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

        $query = VitalArchiveRegister::visibleForUser()->select(['id', 'archive_id', 'nomor_register', 'nomor_urut', 'jenis_item_series', 'unit_pengolah', 'status_hukum', 'media_simpan', 'verified_at', 'tgl_evaluasi_berikutnya', 'created_at', 'verified_by', 'created_by'])
            ->with(['archive' => fn ($q) => $q->select(['id', 'judul_arsip', 'nomor_arsip', 'kode_klasifikasi', 'kode_unit', 'security_level_id']), 'archive.classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'archive.unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'archive.securityLevel' => fn ($q) => $q->select(['id', 'nama_tingkat']), 'verifier' => fn ($q) => $q->select(['id', 'name'])]);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_register', 'like', "%{$search}%")
                    ->orWhere('jenis_item_series', 'like', "%{$search}%")
                    ->orWhere('unit_pengolah', 'like', "%{$search}%")
                    ->orWhere('status_hukum', 'like', "%{$search}%")
                    ->orWhereHas('archive', fn ($aq) => $aq->where('judul_arsip', 'like', "%{$search}%")
                        ->orWhere('tahun', 'like', "%{$search}%")
                        ->orWhereHas('classification', fn ($cq) => $cq->where('nama_klasifikasi', 'like', "%{$search}%")));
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

        $stats = VitalArchiveRegister::visibleForUser()->selectRaw('
            count(*) as total,
            sum(case when verified_at is not null then 1 else 0 end) as verified,
            sum(case when verified_at is null then 1 else 0 end) as pending,
            sum(case when verified_at is not null and tgl_evaluasi_berikutnya <= ? then 1 else 0 end) as need_evaluation
        ', [now()])->first();

        return Inertia::render('admin/vital-archives/index', [
            'registers' => $registers,
            'filters' => $request->only(['search', 'verified']),
            'stats' => $stats,
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', VitalArchiveRegister::class);

        $archives = Archive::visibleForUser()->select(['id', 'nomor_arsip', 'judul_arsip', 'kode_klasifikasi', 'kode_unit', 'lokasi_fisik', 'storage_location_id', 'retention_schedule_id', 'tahun', 'jumlah_berkas', 'satuan'])
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'storageLocation' => fn ($q) => $q->select(['id', 'ruang', 'rak', 'box', 'map'])])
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
                'tahun' => $a->tahun,
                'lokasi_fisik' => $a->lokasi_fisik ?: $a->storageLocation?->display_name,
                'jumlah_berkas' => $a->jumlah_berkas,
                'satuan' => $a->satuan,
                'jangka_simpan' => null,
            ]);

        $userUnit = auth()->user()->unit;

        return Inertia::render('admin/vital-archives/create', [
            'archives' => $archives,
            'unitsList' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
            'selectedArchiveId' => $request->integer('archive_id') ?: null,
        ]);
    }

    public function store(StoreVitalArchiveRegisterRequest $request)
    {
        $this->authorize('create', VitalArchiveRegister::class);

        $data = $request->validated();

        if ($unit = auth()->user()->unit) {
            $data['unit_pengolah'] = $unit->kode_unit;
        }

        $data['nomor_urut'] = (int) VitalArchiveRegister::where('unit_pengolah', $data['unit_pengolah'])->max('nomor_urut') + 1;
        $lastNumber = (int) VitalArchiveRegister::whereYear('created_at', now()->year)
            ->lockForUpdate()
            ->max(DB::raw('CAST(SUBSTRING(nomor_register, -5) AS UNSIGNED)'));
        $data['nomor_register'] = 'VR-'.now()->format('Y').'-'.str_pad($lastNumber + 1, 5, '0', STR_PAD_LEFT);
        $data['created_by'] = auth()->id();

        $archive = Archive::with('retentionSchedule')->findOrFail($data['archive_id']);

        if (! $archive->retentionSchedule) {
            return back()->withErrors(['archive_id' => 'Arsip belum memiliki JRA, tidak dapat diregistrasi sebagai arsip vital.'])->withInput();
        }

        if ($archive->retentionSchedule->nasib_akhir === RetentionFinalAction::Musnah) {
            return back()->withErrors(['archive_id' => 'Arsip tidak dapat diregistrasi sebagai arsip vital karena JRA menetapkan nasib akhir musnah.'])->withInput();
        }

        $register = DB::transaction(function () use ($data, $archive) {
            $register = VitalArchiveRegister::create($data);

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

            $this->notification->vitalArchiveRegistered($register);

            return $register;
        });

        return redirect()->route('admin.vital-archives.show', $register)
            ->with('success', 'Registrasi arsip vital berhasil dibuat.');
    }

    public function show(VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('view', $vitalArchiveRegister);

        $register = $vitalArchiveRegister->load(['archive.classification', 'archive.unit', 'archive.securityLevel',
            'archive.retentionSchedule', 'archive.files', 'verifier', 'creator',
            'editRequests.requester', 'editRequests.reviewer']);

        return Inertia::render('admin/vital-archives/show', [
            'register' => $register,
        ]);
    }

    public function edit(VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('update', $vitalArchiveRegister);

        $user = Auth::user();

        $userUnit = $user->unit;

        return Inertia::render('admin/vital-archives/edit', [
            'register' => $vitalArchiveRegister->load('archive'),
            'unitsList' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'userUnit' => $userUnit ? ['kode_unit' => $userUnit->kode_unit, 'nama_unit' => $userUnit->nama_unit] : null,
            'canChangeUnit' => $user->can('archives.view_all'),
        ]);
    }

    public function update(UpdateVitalArchiveRegisterRequest $request, VitalArchiveRegister $vitalArchiveRegister)
    {
        $this->authorize('update', $vitalArchiveRegister);

        $user = Auth::user();
        $data = $request->validated();

        if (! $user->can('archives.view_all')) {
            if ($unit = $user->unit) {
                $data['unit_pengolah'] = $unit->kode_unit;
            }
        }

        if ($user->hasRole('petugas_pengolah')) {
            VitalArchiveEditRequest::create([
                'vital_archive_register_id' => $vitalArchiveRegister->id,
                'requested_by' => $user->id,
                'old_data' => $vitalArchiveRegister->toArray(),
                'new_data' => $data,
                'status' => 'pending',
            ]);

            $url = '/admin/vital-archives/edit-requests';
            $this->notification->sendToRole('super_admin', 'vital_archives.edit_request', "Edit arsip vital #{$vitalArchiveRegister->nomor_register} membutuhkan persetujuan.", $url);
            $this->notification->sendToRole('admin_arsip', 'vital_archives.edit_request', "Edit arsip vital #{$vitalArchiveRegister->nomor_register} membutuhkan persetujuan.", $url);

            return redirect()->route('admin.vital-archives.index')
                ->with('success', 'Perubahan telah diajukan dan menunggu persetujuan.');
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

        $user = Auth::user();
        $isUnitView = $user->hasRole('petugas_pengolah');

        $registers = VitalArchiveRegister::with(['archive', 'verifier', 'unit'])
            ->orderBy('unit_pengolah')
            ->orderBy('nomor_urut');

        if ($isUnitView) {
            $registers->where('unit_pengolah', $user->kode_unit);
        }

        $registers = $registers->get();

        $unitName = $isUnitView ? ($user->unit?->nama_unit ?? $user->kode_unit) : null;

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.vital-archives', compact('registers', 'isUnitView', 'unitName'))->render());
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="daftar-arsip-vital-'.date('Y-m-d').'.pdf"',
        ]);
    }

    public function exportExcel(Request $request)
    {
        $this->authorize('viewAny', VitalArchiveRegister::class);

        $user = Auth::user();
        $isUnitView = $user->hasRole('petugas_pengolah');

        $registers = VitalArchiveRegister::with(['archive', 'verifier', 'unit'])
            ->orderBy('unit_pengolah')
            ->orderBy('nomor_urut');

        if ($isUnitView) {
            $registers->where('unit_pengolah', $user->kode_unit);
        }

        $registers = $registers->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="daftar-arsip-vital-'.date('Y-m-d').'.csv"',
        ];

        $callback = function () use ($registers, $isUnitView) {
            $file = fopen('php://output', 'w');
            fwrite($file, "\xEF\xBB\xBF");

            if ($isUnitView) {
                fputcsv($file, ['No', 'Jenis/Series Arsip dan Uraian Item Series Arsip', 'Media Simpan Rekam Arsip', 'Volume', 'Kurun Waktu', 'Jangka Simpan', 'Status Hukum', 'Lokasi Simpan', 'Metode Perlindungan', 'Ket']);
            } else {
                fputcsv($file, ['No', 'Unit Kerja/Unit Pengolah', 'Jenis/Series Arsip dan Uraian Item Series Arsip', 'Media Simpan Rekam Arsip', 'Volume', 'Kurun Waktu', 'Jangka Simpan', 'Status Hukum', 'Lokasi Simpan', 'Metode Perlindungan']);
            }

            foreach ($registers as $i => $r) {
                if ($isUnitView) {
                    fputcsv($file, [
                        $i + 1,
                        $r->jenis_item_series,
                        $r->media_simpan,
                        $r->volume,
                        ($r->kurun_waktu_awal ?: '-').' - '.($r->kurun_waktu_akhir ?: 'Sekarang'),
                        $r->jangka_simpan ?: '-',
                        $r->status_hukum ?: '-',
                        $r->lokasi_fisik_register ?: '-',
                        implode(', ', array_map(fn ($v) => VitalProtectionMethod::tryFrom($v)?->label() ?? $v, $r->metode_pelindungan ?? [])),
                        $r->catatan ?: '-',
                    ]);
                } else {
                    fputcsv($file, [
                        $i + 1,
                        $r->unit?->nama_unit ?? $r->unit_pengolah,
                        $r->jenis_item_series,
                        $r->media_simpan,
                        $r->volume,
                        ($r->kurun_waktu_awal ?: '-').' - '.($r->kurun_waktu_akhir ?: 'Sekarang'),
                        $r->jangka_simpan ?: '-',
                        $r->status_hukum ?: '-',
                        $r->lokasi_fisik_register ?: '-',
                        implode(', ', array_map(fn ($v) => VitalProtectionMethod::tryFrom($v)?->label() ?? $v, $r->metode_pelindungan ?? [])),
                    ]);
                }
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function editRequests()
    {
        $this->authorize('viewAny', VitalArchiveRegister::class);

        $requests = VitalArchiveEditRequest::with(['register', 'requester', 'reviewer'])
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/vital-archives/edit-requests', [
            'requests' => $requests,
        ]);
    }

    public function approveEditRequest(Request $request, VitalArchiveEditRequest $editRequest)
    {
        $this->authorize('update', $editRequest->register);

        if ($editRequest->status !== 'pending') {
            return back()->with('error', 'Permintaan edit sudah diproses.');
        }

        $register = $editRequest->register;
        $oldValues = $register->toArray();
        $register->update($editRequest->new_data);

        $editRequest->update([
            'status' => 'approved',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
        ]);

        $this->activityLog->log(
            action: 'edit_request_approved',
            module: 'vital_archives',
            subject: $register,
            description: 'Permintaan edit arsip vital disetujui',
            oldValues: $oldValues,
            newValues: $register->toArray(),
        );

        if ($editRequest->requester) {
            $this->notification->sendToUser(
                $editRequest->requester,
                'vital_archives.edit_approved',
                "Perubahan arsip vital #{$register->nomor_register} telah disetujui.",
                "/admin/vital-archives/{$register->id}",
            );
        }

        return back()->with('success', 'Permintaan edit berhasil disetujui.');
    }

    public function rejectEditRequest(Request $request, VitalArchiveEditRequest $editRequest)
    {
        $this->authorize('update', $editRequest->register);

        if ($editRequest->status !== 'pending') {
            return back()->with('error', 'Permintaan edit sudah diproses.');
        }

        $data = $request->validate(['notes' => 'nullable|string|max:1000']);

        $editRequest->update([
            'status' => 'rejected',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
            'notes' => $data['notes'],
        ]);

        $this->activityLog->log(
            action: 'edit_request_rejected',
            module: 'vital_archives',
            subject: $editRequest->register,
            description: 'Permintaan edit arsip vital ditolak',
        );

        if ($editRequest->requester) {
            $this->notification->sendToUser(
                $editRequest->requester,
                'vital_archives.edit_rejected',
                "Perubahan arsip vital #{$editRequest->register->nomor_register} ditolak.".($data['notes'] ? " Alasan: {$data['notes']}" : ''),
                "/admin/vital-archives/{$editRequest->register->id}",
            );
        }

        return back()->with('success', 'Permintaan edit berhasil ditolak.');
    }

    public function cancelEditRequest(VitalArchiveEditRequest $editRequest)
    {
        if ($editRequest->requested_by !== Auth::id()) {
            return back()->with('error', 'Anda tidak berhak membatalkan permintaan ini.');
        }

        if ($editRequest->status !== 'pending') {
            return back()->with('error', 'Permintaan edit sudah diproses.');
        }

        $editRequest->update([
            'status' => 'cancelled',
            'reviewed_by' => Auth::id(),
            'reviewed_at' => now(),
        ]);

        $this->activityLog->log(
            action: 'edit_request_cancelled',
            module: 'vital_archives',
            subject: $editRequest->register,
            description: 'Permintaan edit arsip vital dibatalkan oleh pengaju',
        );

        return back()->with('success', 'Permintaan edit berhasil dibatalkan.');
    }
}
