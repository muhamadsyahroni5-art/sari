<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\DisposalStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDisposalRequest;
use App\Models\Archive;
use App\Models\ArchiveDisposal;
use App\Models\DestructionReport;
use App\Models\DisposalApproval;
use App\Models\TransferReport;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DisposalController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index(Request $request)
    {
        $query = ArchiveDisposal::with(['archive', 'creator']);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_usul', 'like', "%{$search}%")
                    ->orWhereHas('archive', fn ($q) => $q->where('judul_arsip', 'like', "%{$search}%"));
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($jenis = $request->get('jenis')) {
            $query->where('jenis', $jenis);
        }

        $disposals = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $total = ArchiveDisposal::count();
        $stats = [
            'total' => $total,
            'identified' => ArchiveDisposal::where('status', DisposalStatus::Identified)->count(),
            'proposed' => ArchiveDisposal::where('status', DisposalStatus::Proposed)->count(),
            'reviewed' => ArchiveDisposal::where('status', DisposalStatus::Reviewed)->count(),
            'approved' => ArchiveDisposal::where('status', DisposalStatus::Approved)->count(),
            'rejected' => ArchiveDisposal::where('status', DisposalStatus::Rejected)->count(),
            'destroyed' => ArchiveDisposal::where('status', DisposalStatus::Destroyed)->count(),
            'transferred' => ArchiveDisposal::where('status', DisposalStatus::Transferred)->count(),
        ];

        return Inertia::render('admin/disposals/index', [
            'disposals' => $disposals,
            'filters' => $request->only(['search', 'status', 'jenis']),
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        $archives = Archive::with('retentionSchedule')
            ->whereIn('status', [ArchiveStatus::Inactive->value, ArchiveStatus::Active->value])
            ->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'nomor_arsip' => $a->nomor_arsip,
                'judul_arsip' => $a->judul_arsip,
                'kode_klasifikasi' => $a->kode_klasifikasi,
                'uraian' => $a->uraian,
                'tahun' => $a->tahun,
                'kode_unit' => $a->kode_unit,
                'status' => $a->status->value,
                'jumlah_berkas' => $a->jumlah_berkas,
                'satuan' => $a->satuan,
                'keterangan' => $a->keterangan,
                'tingkat_perkembangan' => $a->tingkat_perkembangan,
                'retention_schedule' => $a->retentionSchedule ? [
                    'id' => $a->retentionSchedule->id,
                    'jenis_arsip' => $a->retentionSchedule->jenis_arsip,
                    'retensi_aktif_tahun' => $a->retentionSchedule->retensi_aktif_tahun,
                    'retensi_inaktif_tahun' => $a->retentionSchedule->retensi_inaktif_tahun,
                    'nasib_akhir' => $a->retentionSchedule->nasib_akhir,
                    'dasar_pertimbangan' => $a->retentionSchedule->dasar_pertimbangan,
                ] : null,
            ]);

        return Inertia::render('admin/disposals/create', [
            'archives' => $archives,
        ]);
    }

    public function store(StoreDisposalRequest $request)
    {
        $disposal = ArchiveDisposal::create(array_merge(
            $request->validated(),
            ['created_by' => auth()->id(), 'status' => DisposalStatus::Identified->value]
        ));
        $this->activityLog->log('create', 'disposals', $disposal);

        return redirect()->route('admin.disposals.index')
            ->with('success', 'Usulan penyusutan dibuat');
    }

    public function show(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('view', $archiveDisposal);

        $archiveDisposal->load(['archive', 'creator', 'approvals.user', 'destructionReport.executedBy', 'transferReport.executedBy']);

        return Inertia::render('admin/disposals/show', [
            'disposal' => $archiveDisposal,
        ]);
    }

    public function submit(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('submit', $archiveDisposal);

        $archiveDisposal->update(['status' => DisposalStatus::Proposed->value]);
        $this->activityLog->log('submit', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan telah disubmit');
    }

    public function review(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('review', $archiveDisposal);

        $archiveDisposal->update(['status' => DisposalStatus::Reviewed->value]);
        DisposalApproval::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'user_id' => auth()->id(),
            'tahap' => 'verifikasi',
            'keputusan' => 'setuju',
            'approved_at' => now(),
        ]);
        $this->activityLog->log('review', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan telah direview');
    }

    public function approve(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('approve', $archiveDisposal);

        $archiveDisposal->update(['status' => DisposalStatus::Approved->value]);
        DisposalApproval::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'user_id' => auth()->id(),
            'tahap' => 'approval_final',
            'keputusan' => 'setuju',
            'approved_at' => now(),
        ]);
        $this->activityLog->log('approve', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan penyusutan disetujui');
    }

    public function reject(Request $request, ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('reject', $archiveDisposal);

        $request->validate(['catatan' => 'nullable|string|max:500']);

        $currentStatus = $archiveDisposal->status;
        $archiveDisposal->update(['status' => DisposalStatus::Rejected->value]);
        DisposalApproval::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'user_id' => auth()->id(),
            'tahap' => $currentStatus === DisposalStatus::Reviewed->value ? 'approval_final' : 'verifikasi',
            'keputusan' => 'tolak',
            'catatan' => $request->catatan,
            'approved_at' => now(),
        ]);
        $this->activityLog->log('reject', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan penyusutan ditolak');
    }

    public function destroy(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('destroy', $archiveDisposal);

        $archiveDisposal->update(['status' => DisposalStatus::Destroyed->value, 'tanggal_destroy' => now()]);
        if ($archiveDisposal->archive) {
            $archiveDisposal->archive->delete();
        }

        DestructionReport::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'nomor_berita_acara' => 'BA-MUSNAH-'.$archiveDisposal->id.'-'.now()->format('Ymd'),
            'tanggal_musnah' => now(),
            'cara_musnah' => 'Dihancurkan menggunakan mesin penghancur kertas',
            'executed_by' => auth()->id(),
        ]);
        $this->activityLog->log('destroy', 'disposals', $archiveDisposal);

        return back()->with('success', 'Arsip berhasil dimusnahkan');
    }

    public function transfer(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('transfer', $archiveDisposal);

        $archiveDisposal->update(['status' => DisposalStatus::Transferred->value, 'tanggal_transfer' => now()]);

        TransferReport::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'nomor_berita_acara' => 'BA-SERAH-'.$archiveDisposal->id.'-'.now()->format('Ymd'),
            'tanggal_serah' => now(),
            'lembaga_tujuan' => $archiveDisposal->lembaga_tujuan ?? 'Lembaga terkait',
            'executed_by' => auth()->id(),
        ]);
        $this->activityLog->log('transfer', 'disposals', $archiveDisposal);

        return back()->with('success', 'Arsip berhasil ditransfer');
    }
}
