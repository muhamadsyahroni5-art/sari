<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\BorrowStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ApproveBorrowRequest;
use App\Http\Requests\RejectBorrowRequest;
use App\Http\Requests\ReturnBorrowRequest;
use App\Http\Requests\StoreBorrowRequest;
use App\Http\Requests\UpdateBorrowRequest;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class BorrowController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', ArchiveBorrow::class);

        $user = auth()->user();
        $canApproveAll = $user->can('borrows.approve');

        $query = ArchiveBorrow::select(['id', 'archive_id', 'peminjam_id', 'disetujui_by', 'status', 'alasan_peminjaman', 'nama_peminjam', 'nip_peminjam', 'unit_peminjam', 'telepon_peminjam', 'tanggal_pinjam', 'tanggal_kembali', 'batas_waktu', 'catatan_persetujuan', 'created_at'])
            ->with(['archive.vitalRegister', 'peminjam.unit', 'penyetuju']);

        if (! $canApproveAll) {
            $query->where('peminjam_id', $user->id);
        }

        $today = today()->toDateString();
        $stats = ArchiveBorrow::selectRaw('
            sum(case when status = ? then 1 else 0 end) as menunggu,
            sum(case when status = ? or status = ? then 1 else 0 end) as dipinjam,
            sum(case when status = ? and batas_waktu < ? then 1 else 0 end) as terlambat,
            sum(case when status = ? and date(tanggal_kembali) = ? then 1 else 0 end) as dikembalikan_hari_ini
        ', [
            BorrowStatus::Requested->value,
            BorrowStatus::Approved->value,
            BorrowStatus::Borrowed->value,
            BorrowStatus::Borrowed->value,
            $today,
            BorrowStatus::Returned->value,
            $today,
        ])->first();

        $borrows = $query
            ->when(request('status'), fn ($q, $s) => $q->where('status', $s))
            ->when(request('search'), fn ($q, $s) => $q->where(function ($q) use ($s) {
                $q->whereHas('archive', fn ($aq) => $aq->where('judul_arsip', 'like', "%{$s}%")
                    ->orWhere('nomor_arsip', 'like', "%{$s}%"))
                    ->orWhereHas('peminjam.unit', fn ($uq) => $uq->where('name', 'like', "%{$s}%"));
            }))
            ->when(request('date_from'), fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when(request('date_to'), fn ($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->orderBy('created_at', 'desc')
            ->paginate(20)->withQueryString()
            ->through(fn ($b) => [
                'id' => $b->id,
                'status' => $b->status->value,
                'status_label' => $b->status->label(),
                'status_color' => $b->status->color(),
                'is_overdue' => $b->isOverdue(),
                'is_terlambat_kembali' => $b->isTerlambatKembali(),
                'peminjam_id' => $b->peminjam_id,
                'alasan_peminjaman' => $b->alasan_peminjaman,
                'tanggal_pinjam' => $b->tanggal_pinjam?->format('Y-m-d'),
                'tanggal_kembali' => $b->tanggal_kembali?->format('Y-m-d'),
                'batas_waktu' => $b->batas_waktu?->format('Y-m-d'),
                'durasi' => $b->durasiPinjam(),
                'catatan_persetujuan' => $b->catatan_persetujuan,
                'created_at' => $b->created_at->format('Y-m-d H:i'),
                'is_vital_archive' => $b->archive && $b->archive->vitalRegister ? true : false,
                'archive' => $b->archive ? [
                    'id' => $b->archive->id,
                    'judul_arsip' => $b->archive->judul_arsip,
                    'nomor_arsip' => $b->archive->nomor_arsip,
                ] : null,
                'nama_peminjam' => $b->nama_peminjam,
                'nip_peminjam' => $b->nip_peminjam,
                'unit_peminjam' => $b->unit_peminjam,
                'telepon_peminjam' => $b->telepon_peminjam,
                'peminjam' => $b->peminjam ? [
                    'name' => $b->peminjam->name,
                    'nip' => $b->peminjam->nip,
                    'telepon' => $b->peminjam->telepon,
                    'unit' => $b->peminjam->unit?->nama_unit,
                ] : null,
                'penyetuju' => $b->penyetuju ? [
                    'name' => $b->penyetuju->name,
                    'nip' => $b->penyetuju->nip,
                ] : null,
            ]);

        return Inertia::render('admin/borrows/index', [
            'borrows' => $borrows,
            'stats' => $stats,
            'overdue_count' => (int) ($stats->terlambat ?? 0),
            'filters' => request()->only(['status', 'search', 'date_from', 'date_to']),
        ]);
    }

    public function create()
    {
        $this->authorize('create', ArchiveBorrow::class);

        $statusFilter = request('status', ArchiveStatus::Active->value);

        return Inertia::render('admin/borrows/create', [
            'archives' => Archive::visibleForUser()->select('id', 'judul_arsip', 'nomor_arsip', 'status')
                ->when($statusFilter, fn ($q, $s) => $q->where('status', $s))
                ->orderBy('judul_arsip')
                ->get(),
            'selectedStatus' => $statusFilter,
        ]);
    }

    public function store(StoreBorrowRequest $request)
    {
        $data = $request->validated();

        unset($data['bukti_peminjaman']);

        $borrow = ArchiveBorrow::create([
            ...$data,
            'peminjam_id' => auth()->id(),
            'status' => BorrowStatus::Requested,
        ]);

        if ($request->hasFile('bukti_peminjaman')) {
            $file = $request->file('bukti_peminjaman');
            $extension = $file->getClientOriginalExtension();

            $nama = Str::slug($borrow->nama_peminjam ?? 'unknown', '_');
            $archive = Archive::find($borrow->archive_id);
            $kodeArsip = $archive ? str_replace('/', '-', $archive->nomor_arsip ?? 'unknown') : 'unknown';

            $filename = "{$nama}_{$kodeArsip}_{$borrow->id}.{$extension}";
            $borrow->update(['bukti_peminjaman' => $file->storeAs('borrows', $filename, 'public')]);
        }

        $borrow->recordHistory(BorrowStatus::Requested, BorrowStatus::Requested, 'Permintaan peminjaman diajukan');
        $this->activityLog->log('request', 'borrows', $borrow);
        $this->notification->borrowRequested($borrow);

        return redirect()->route('admin.borrows.index')
            ->with('success', 'Permintaan peminjaman berhasil diajukan');
    }

    public function show(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('view', $archiveBorrow);

        $archiveBorrow->load([
            'archive', 'archive.vitalRegister', 'archive.storageLocation', 'archive.classification', 'archive.securityLevel', 'archive.unit',
            'peminjam.unit', 'peminjam.unit',
            'penyetuju', 'histories.user',
        ]);

        $data = [
            'id' => $archiveBorrow->id,
            'status' => $archiveBorrow->status->value,
            'status_label' => $archiveBorrow->status->label(),
            'status_color' => $archiveBorrow->status->color(),
            'is_overdue' => $archiveBorrow->isOverdue(),
            'is_terlambat_kembali' => $archiveBorrow->isTerlambatKembali(),
            'is_vital_archive' => $archiveBorrow->archive && $archiveBorrow->archive->vitalRegister ? true : false,
            'peminjam_id' => $archiveBorrow->peminjam_id,
            'alasan_peminjaman' => $archiveBorrow->alasan_peminjaman,
            'tanggal_pinjam' => $archiveBorrow->tanggal_pinjam?->format('Y-m-d'),
            'tanggal_kembali' => $archiveBorrow->tanggal_kembali?->format('Y-m-d'),
            'batas_waktu' => $archiveBorrow->batas_waktu?->format('Y-m-d'),
            'durasi' => $archiveBorrow->durasiPinjam(),
            'catatan_persetujuan' => $archiveBorrow->catatan_persetujuan,
            'nama_peminjam' => $archiveBorrow->nama_peminjam,
            'nip_peminjam' => $archiveBorrow->nip_peminjam,
            'unit_peminjam' => $archiveBorrow->unit_peminjam,
            'telepon_peminjam' => $archiveBorrow->telepon_peminjam,
            'bukti_peminjaman' => $archiveBorrow->bukti_peminjaman,
            'bukti_peminjaman_url' => $archiveBorrow->bukti_peminjaman ? Storage::disk('public')->url($archiveBorrow->bukti_peminjaman) : null,
            'created_at' => $archiveBorrow->created_at->format('Y-m-d H:i'),
            'updated_at' => $archiveBorrow->updated_at->format('Y-m-d H:i'),
            'archive' => $archiveBorrow->archive ? [
                'id' => $archiveBorrow->archive->id,
                'judul_arsip' => $archiveBorrow->archive->judul_arsip,
                'nomor_arsip' => $archiveBorrow->archive->nomor_arsip,
                'tahun' => $archiveBorrow->archive->tahun,
                'klasifikasi' => $archiveBorrow->archive->classification?->nama_klasifikasi,
                'unit' => $archiveBorrow->archive->unit?->nama_unit,
                'security_level' => $archiveBorrow->archive->securityLevel?->nama_tingkat,
                'storage_location' => $archiveBorrow->archive->storageLocation?->display_name,
            ] : null,
            'peminjam' => $archiveBorrow->peminjam ? [
                'name' => $archiveBorrow->peminjam->name,
                'nip' => $archiveBorrow->peminjam->nip,
                'telepon' => $archiveBorrow->peminjam->telepon,
                'unit' => $archiveBorrow->peminjam->unit?->nama_unit,
                'email' => $archiveBorrow->peminjam->email,
            ] : null,
            'penyetuju' => $archiveBorrow->penyetuju ? [
                'name' => $archiveBorrow->penyetuju->name,
                'nip' => $archiveBorrow->penyetuju->nip,
            ] : null,
            'histories' => $archiveBorrow->histories->map(fn ($h) => [
                'id' => $h->id,
                'status_dari' => $h->status_dari,
                'status_ke' => $h->status_ke,
                'keterangan' => $h->keterangan,
                'user' => $h->user ? ['name' => $h->user->name] : null,
                'created_at' => $h->created_at->format('Y-m-d H:i'),
            ]),
        ];

        return Inertia::render('admin/borrows/show', [
            'borrow' => $data,
        ]);
    }

    public function edit(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('update', $archiveBorrow);

        $archiveBorrow->load('archive');

        return Inertia::render('admin/borrows/edit', [
            'borrow' => [
                'id' => $archiveBorrow->id,
                'status' => $archiveBorrow->status->value,
                'alasan_peminjaman' => $archiveBorrow->alasan_peminjaman,
                'tanggal_pinjam' => $archiveBorrow->tanggal_pinjam?->format('Y-m-d'),
                'batas_waktu' => $archiveBorrow->batas_waktu?->format('Y-m-d'),
                'nama_peminjam' => $archiveBorrow->nama_peminjam,
                'nip_peminjam' => $archiveBorrow->nip_peminjam,
                'unit_peminjam' => $archiveBorrow->unit_peminjam,
                'telepon_peminjam' => $archiveBorrow->telepon_peminjam,
                'bukti_peminjaman' => $archiveBorrow->bukti_peminjaman,
                'bukti_peminjaman_url' => $archiveBorrow->bukti_peminjaman ? Storage::disk('public')->url($archiveBorrow->bukti_peminjaman) : null,
                'catatan_persetujuan' => $archiveBorrow->catatan_persetujuan,
                'archive' => $archiveBorrow->archive ? [
                    'judul_arsip' => $archiveBorrow->archive->judul_arsip,
                    'nomor_arsip' => $archiveBorrow->archive->nomor_arsip,
                ] : null,
            ],
        ]);
    }

    public function update(UpdateBorrowRequest $request, ArchiveBorrow $archiveBorrow)
    {
        $old = $archiveBorrow->replicate();
        $data = $request->validated();

        if ($request->hasFile('bukti_peminjaman')) {
            if ($archiveBorrow->bukti_peminjaman) {
                Storage::disk('public')->delete($archiveBorrow->bukti_peminjaman);
            }

            $file = $request->file('bukti_peminjaman');
            $extension = $file->getClientOriginalExtension();

            $nama = Str::slug($archiveBorrow->nama_peminjam ?? 'unknown', '_');
            $archive = $archiveBorrow->archive;
            $kodeArsip = $archive ? str_replace('/', '-', $archive->nomor_arsip ?? 'unknown') : 'unknown';

            $filename = "{$nama}_{$kodeArsip}_{$archiveBorrow->id}.{$extension}";
            $data['bukti_peminjaman'] = $file->storeAs('borrows', $filename, 'public');
        } else {
            unset($data['bukti_peminjaman']);
        }

        $archiveBorrow->update($data);

        if ($archiveBorrow->status === BorrowStatus::NeedsRevision && auth()->id() === $archiveBorrow->peminjam_id) {
            $oldStatus = $archiveBorrow->status;
            $archiveBorrow->update(['status' => BorrowStatus::Requested]);
            $archiveBorrow->recordHistory($oldStatus, BorrowStatus::Requested, 'Permohonan diajukan ulang setelah revisi');
        }

        $this->activityLog->log('update', 'borrows', $archiveBorrow, null, $old->toArray(), $archiveBorrow->toArray());

        return redirect()->route('admin.borrows.index')
            ->with('success', 'Peminjaman berhasil diperbarui');
    }

    public function destroy(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('delete', $archiveBorrow);

        $this->activityLog->log('delete', 'borrows', $archiveBorrow);
        $archiveBorrow->delete();

        return redirect()->route('admin.borrows.index')
            ->with('success', 'Peminjaman berhasil dibatalkan');
    }

    public function approve(ApproveBorrowRequest $request, ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('approve', $archiveBorrow);

        if (! $archiveBorrow->bukti_peminjaman) {
            return back()->with('error', 'Bukti peminjaman harus diupload sebelum menyetujui');
        }

        $oldStatus = $archiveBorrow->status;

        $archiveBorrow->update([
            'status' => BorrowStatus::Approved,
            'disetujui_by' => auth()->id(),
            'catatan_persetujuan' => $request->input('catatan_persetujuan'),
        ]);

        $archiveBorrow->recordHistory($oldStatus, BorrowStatus::Approved, $request->input('catatan_persetujuan'));
        $this->activityLog->log('approve', 'borrows', $archiveBorrow);
        $this->notification->borrowApproved($archiveBorrow);

        return back()->with('success', 'Peminjaman berhasil disetujui');
    }

    public function take(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('take', $archiveBorrow);

        $oldStatus = $archiveBorrow->status;

        $archiveBorrow->update([
            'status' => BorrowStatus::Borrowed,
            'tanggal_pinjam' => now(),
        ]);

        $archiveBorrow->recordHistory($oldStatus, BorrowStatus::Borrowed, 'Arsip diambil oleh peminjam');
        $this->activityLog->log('take', 'borrows', $archiveBorrow);

        return back()->with('success', 'Arsip berhasil diambil oleh peminjam');
    }

    public function reject(RejectBorrowRequest $request, ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('reject', $archiveBorrow);

        $oldStatus = $archiveBorrow->status;

        $archiveBorrow->update([
            'status' => BorrowStatus::NeedsRevision,
            'disetujui_by' => auth()->id(),
            'catatan_persetujuan' => $request->input('catatan_persetujuan'),
        ]);

        $historyKeterangan = $request->input('catatan_persetujuan')
            ? 'Permohonan ditolak: '.$request->input('catatan_persetujuan')
            : 'Permohonan ditolak';

        $archiveBorrow->recordHistory($oldStatus, BorrowStatus::NeedsRevision, $historyKeterangan);
        $this->activityLog->log('reject', 'borrows', $archiveBorrow);
        $this->notification->borrowNeedsRevision($archiveBorrow);

        return back()->with('success', 'Peminjaman ditolak, pengirim dapat merevisi dan mengajukan ulang');
    }

    public function acceptRejection(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('acceptRejection', $archiveBorrow);

        $oldStatus = $archiveBorrow->status;
        $archiveBorrow->update(['status' => BorrowStatus::Rejected]);

        $archiveBorrow->recordHistory($oldStatus, BorrowStatus::Rejected, 'Penolakan diterima');
        $this->activityLog->log('accept_rejection', 'borrows', $archiveBorrow);
        $this->notification->borrowRejected($archiveBorrow);

        return back()->with('success', 'Penolakan peminjaman telah diterima');
    }

    public function return(ReturnBorrowRequest $request, ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('return', $archiveBorrow);

        $oldStatus = $archiveBorrow->status;

        $archiveBorrow->update([
            'status' => BorrowStatus::Returned,
            'tanggal_kembali' => now(),
            'catatan_persetujuan' => $request->input('catatan_persetujuan'),
        ]);

        $archiveBorrow->recordHistory($oldStatus, BorrowStatus::Returned, $request->input('catatan_persetujuan'));
        $this->activityLog->log('return', 'borrows', $archiveBorrow);
        $this->notification->borrowReturned($archiveBorrow);

        return back()->with('success', 'Arsip berhasil dikembalikan');
    }

    public function bulkApprove()
    {
        $this->authorize('approve', ArchiveBorrow::class);

        $ids = request('ids', []);
        $count = 0;
        $skipped = 0;
        $user = auth()->user();

        $eligible = ArchiveBorrow::whereIn('id', $ids)
            ->where('status', BorrowStatus::Requested)
            ->whereNotNull('bukti_peminjaman')
            ->when(! $user->can('vital_archives.verify'), fn ($q) => $q->whereDoesntHave('archive.vitalRegister'))
            ->pluck('id');

        $total = count($eligible);

        if ($total > 0) {
            ArchiveBorrow::whereIn('id', $eligible)->update([
                'status' => BorrowStatus::Approved,
                'disetujui_by' => auth()->id(),
            ]);

            ArchiveBorrow::whereIn('id', $eligible)->chunk(100, function ($borrows) use (&$count) {
                foreach ($borrows as $borrow) {
                    $borrow->recordHistory(BorrowStatus::Requested, BorrowStatus::Approved, 'Disetujui secara massal');
                    $this->activityLog->log('approve', 'borrows', $borrow);
                    $count++;
                }
            });
        }

        $skipped = count($ids) - $total;
        $msg = "{$count} peminjaman berhasil disetujui";
        if ($skipped) {
            $msg .= ", {$skipped} dilewati karena belum upload bukti";
        }

        return back()->with('success', $msg);
    }

    public function bulkReject()
    {
        $this->authorize('approve', ArchiveBorrow::class);

        $ids = request('ids', []);
        $count = 0;
        $user = auth()->user();

        $eligible = ArchiveBorrow::whereIn('id', $ids)
            ->where('status', BorrowStatus::Requested)
            ->when(! $user->can('vital_archives.verify'), fn ($q) => $q->whereDoesntHave('archive.vitalRegister'))
            ->pluck('id');

        $total = count($eligible);

        if ($total > 0) {
            ArchiveBorrow::whereIn('id', $eligible)->update([
                'status' => BorrowStatus::Rejected,
                'disetujui_by' => auth()->id(),
            ]);

            ArchiveBorrow::whereIn('id', $eligible)->chunk(100, function ($borrows) use (&$count) {
                foreach ($borrows as $borrow) {
                    $borrow->recordHistory(BorrowStatus::Requested, BorrowStatus::Rejected, 'Ditolak secara massal');
                    $this->activityLog->log('reject', 'borrows', $borrow);
                    $count++;
                }
            });
        }

        return back()->with('success', "{$count} peminjaman berhasil ditolak");
    }

    public function exportPdf()
    {
        $this->authorize('viewAny', ArchiveBorrow::class);

        $user = auth()->user();
        $canApproveAll = $user->can('borrows.approve');

        $query = ArchiveBorrow::with(['archive', 'peminjam.unit', 'penyetuju']);

        if (! $canApproveAll) {
            $query->where('peminjam_id', $user->id);
        }

        $borrows = $query
            ->when(request('status'), fn ($q, $s) => $q->where('status', $s))
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn ($b) => [
                'Peminjam' => $b->nama_peminjam ?? $b->peminjam?->name ?? '-',
                'NIP' => $b->nip_peminjam ?? '-',
                'Unit' => $b->unit_peminjam ?? $b->peminjam?->unit?->nama_unit ?? '-',
                'Telepon' => $b->telepon_peminjam ?? '-',
                'Judul Arsip' => $b->archive?->judul_arsip ?? '-',
                'Nomor Arsip' => $b->archive?->nomor_arsip ?? '-',
                'Tgl Pinjam' => $b->tanggal_pinjam?->format('d/m/Y') ?? '-',
                'Batas Waktu' => $b->batas_waktu?->format('d/m/Y') ?? '-',
                'Tgl Kembali' => $b->tanggal_kembali?->format('d/m/Y') ?? '-',
                'Status' => $b->status->label(),
            ])->toArray();

        $this->activityLog->log('export_pdf', 'borrows', auth()->user(), 'Export PDF data peminjaman');

        $html = view('exports.report-pdf', [
            'type' => 'peminjaman',
            'data' => $borrows,
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $filename = 'data-peminjaman-'.now()->format('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function uploadBukti(Request $request, ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('update', $archiveBorrow);

        $data = $request->validate([
            'bukti_peminjaman' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:5120'],
        ]);

        $old = $archiveBorrow->replicate();

        if ($archiveBorrow->bukti_peminjaman) {
            Storage::disk('public')->delete($archiveBorrow->bukti_peminjaman);
        }

        $file = $request->file('bukti_peminjaman');
        $extension = $file->getClientOriginalExtension();
        $nama = Str::slug($archiveBorrow->nama_peminjam ?? 'unknown', '_');
        $archive = $archiveBorrow->archive;
        $kodeArsip = $archive ? str_replace('/', '-', $archive->nomor_arsip ?? 'unknown') : 'unknown';
        $filename = "{$nama}_{$kodeArsip}_{$archiveBorrow->id}.{$extension}";
        $path = $file->storeAs('borrows', $filename, 'public');

        $archiveBorrow->update(['bukti_peminjaman' => $path]);

        $this->activityLog->log('upload_bukti', 'borrows', $archiveBorrow, null, $old->toArray(), $archiveBorrow->toArray());

        return redirect()->back()->with('success', 'Bukti peminjaman berhasil diupload');
    }

    public function printLetter(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('view', $archiveBorrow);

        $archiveBorrow->load([
            'archive', 'archive.classification',
            'peminjam.unit', 'peminjam.unit',
            'penyetuju',
        ]);

        $html = view('exports.borrow-letter', [
            'borrow' => $archiveBorrow,
        ])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'surat-peminjaman-'.$archiveBorrow->id.'-'.now()->format('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }
}
