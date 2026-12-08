<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\DisposalStatus;
use App\Enums\RetentionFinalAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDisposalRequest;
use App\Models\Archive;
use App\Models\ArchiveDisposal;
use App\Models\DestructionReport;
use App\Models\DisposalApproval;
use App\Models\TransferReport;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Dompdf\Dompdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DisposalController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ArchiveDisposal::class);

        $query = ArchiveDisposal::select(['id', 'nomor_usul', 'jenis', 'status', 'created_at', 'archive_id', 'created_by'])
            ->with(['archive' => fn ($q) => $q->select(['id', 'judul_arsip', 'nomor_arsip']), 'creator' => fn ($q) => $q->select(['id', 'name'])]);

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

        $stats = ArchiveDisposal::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as identified,
            sum(case when status = ? then 1 else 0 end) as proposed,
            sum(case when status = ? then 1 else 0 end) as reviewed,
            sum(case when status = ? then 1 else 0 end) as approved,
            sum(case when status = ? then 1 else 0 end) as rejected,
            sum(case when status = ? then 1 else 0 end) as destroyed,
            sum(case when status = ? then 1 else 0 end) as transferred
        ', [
            DisposalStatus::Identified->value,
            DisposalStatus::Proposed->value,
            DisposalStatus::Reviewed->value,
            DisposalStatus::Approved->value,
            DisposalStatus::Rejected->value,
            DisposalStatus::Destroyed->value,
            DisposalStatus::Transferred->value,
        ])->first();

        return Inertia::render('admin/disposals/index', [
            'disposals' => $disposals,
            'filters' => $request->only(['search', 'status', 'jenis']),
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        $archives = Archive::visibleForUser()->with('retentionSchedule')
            ->where('status', ArchiveStatus::Inactive)
            ->whereDoesntHave('vitalRegister')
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
        $data = $request->validated();

        $disposal = DB::transaction(function () use ($data) {
            $archive = Archive::where('id', $data['archive_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($archive->vitalRegister()->exists()) {
                abort(422, 'Arsip vital tidak dapat diusulkan penyusutan.');
            }

            if ($data['jenis'] === 'musnah' && $archive->guardedArchive()->exists()) {
                abort(422, 'Arsip terjaga tidak dapat dimusnahkan.');
            }

            if ($archive->status !== ArchiveStatus::Inactive) {
                abort(422, 'Arsip harus berstatus Inaktif sebelum dapat diusulkan penyusutan.');
            }

            if (! $archive->retentionSchedule) {
                abort(422, 'Arsip belum memiliki JRA (Jadwal Retensi Arsip).');
            }

            $jra = $archive->retentionSchedule;
            $eligibleYear = $archive->tahun + $jra->retensi_aktif_tahun + $jra->retensi_inaktif_tahun;
            if ($eligibleYear > now()->year) {
                abort(422, 'Masa retensi arsip belum terlampaui.');
            }

            $jenis = $data['jenis'];
            if ($jra->nasib_akhir === RetentionFinalAction::DinilaiKembali) {
                if (blank($data['referensi_jra'] ?? null)) {
                    abort(422, 'JRA menetapkan Dinilai Kembali. Referensi berita acara penilaian kembali wajib diisi.');
                }
            } elseif ($jenis === 'musnah' && $jra->nasib_akhir !== RetentionFinalAction::Musnah) {
                abort(422, 'Berdasarkan JRA, arsip ini tidak dapat dimusnahkan.');
            } elseif ($jenis === 'serah' && $jra->nasib_akhir !== RetentionFinalAction::Permanen) {
                abort(422, 'Berdasarkan JRA, arsip ini tidak dapat diserahkan.');
            }

            return ArchiveDisposal::create(array_merge(
                $data,
                ['created_by' => auth()->id(), 'status' => DisposalStatus::Identified->value]
            ));
        });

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
        $this->notification->disposalProposed($archiveDisposal);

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
        $this->notification->disposalReviewed($archiveDisposal);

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
        $this->notification->disposalApproved($archiveDisposal);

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
        $this->notification->disposalRejected($archiveDisposal);

        return back()->with('success', 'Usulan penyusutan ditolak');
    }

    public function destroy(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('destroy', $archiveDisposal);

        $archive = $archiveDisposal->archive;

        if (! $archive || $archive->status !== ArchiveStatus::Inactive) {
            return back()->with('error', 'Arsip sudah tidak berstatus inaktif dan tidak dapat dimusnahkan.');
        }

        DB::transaction(function () use ($archiveDisposal, $archive) {
            $archiveDisposal->update(['status' => DisposalStatus::Destroyed->value, 'tanggal_destroy' => now()]);

            // Pemusnahan mengeluarkan arsip dari stok lokal sebelum catatannya diarsipkan.
            $archive->update([
                'status' => ArchiveStatus::Destroyed,
                'storage_location_id' => null,
            ]);
            $archive->delete();

            DestructionReport::create([
                'archive_disposal_id' => $archiveDisposal->id,
                'nomor_berita_acara' => 'BA-MUSNAH-'.$archiveDisposal->id.'-'.now()->format('Ymd'),
                'tanggal_musnah' => now(),
                'cara_musnah' => 'Dihancurkan menggunakan mesin penghancur kertas',
                'executed_by' => auth()->id(),
            ]);

            $this->activityLog->log('destroy', 'disposals', $archiveDisposal);
            $this->notification->disposalDestroyed($archiveDisposal);
        });

        return back()->with('success', 'Arsip berhasil dimusnahkan');
    }

    public function transfer(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('transfer', $archiveDisposal);

        $archive = $archiveDisposal->archive;

        if (! $archive || $archive->status !== ArchiveStatus::Inactive) {
            return back()->with('error', 'Arsip sudah tidak berstatus inaktif dan tidak dapat diserahkan.');
        }

        DB::transaction(function () use ($archiveDisposal, $archive) {
            $archiveDisposal->update(['status' => DisposalStatus::Transferred->value, 'tanggal_transfer' => now()]);

            // Setelah diserahkan, arsip menjadi permanen dan keluar dari stok lokal.
            $archive->update([
                'status' => ArchiveStatus::Permanent,
                'storage_location_id' => null,
            ]);

            TransferReport::create([
                'archive_disposal_id' => $archiveDisposal->id,
                'nomor_berita_acara' => 'BA-SERAH-'.$archiveDisposal->id.'-'.now()->format('Ymd'),
                'tanggal_serah' => now(),
                'lembaga_tujuan' => $archiveDisposal->lembaga_tujuan ?? 'Lembaga terkait',
                'executed_by' => auth()->id(),
            ]);

            $this->activityLog->log('transfer', 'disposals', $archiveDisposal);
            $this->notification->disposalTransferred($archiveDisposal);
        });

        return back()->with('success', 'Arsip berhasil ditransfer');
    }

    public function cetakBeritaAcara(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('view', $archiveDisposal);

        $report = match ($archiveDisposal->jenis) {
            'musnah' => $archiveDisposal->destructionReport,
            'serah' => $archiveDisposal->transferReport,
            default => null,
        };

        if (! $report) {
            return back()->with('error', 'Berita acara belum tersedia.');
        }

        $archiveDisposal->load(['archive.classification', 'archive.unit', 'creator', 'destructionReport.executedBy', 'transferReport.executedBy']);

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.berita-acara-penyusutan', [
            'disposal' => $archiveDisposal,
            'report' => $report,
        ])->render());
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$report->nomor_berita_acara.'.pdf"',
        ]);
    }
}
