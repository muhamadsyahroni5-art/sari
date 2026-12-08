<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\TransferStatus;
use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\ArchiveTransfer;
use App\Models\StorageLocation;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ArchiveTransferController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ArchiveTransfer::class);

        $query = ArchiveTransfer::withCount('archives')
            ->with([
                'unit:kode_unit,nama_unit',
                'destination:id,kode_boks,ruang,rak,box',
                'creator:id,name',
                'verifier:id,name',
                'approver:id,name',
            ])
            ->visibleForUser();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_berita_acara', 'like', "%{$search}%")
                    ->orWhereHas('unit', fn ($unitQuery) => $unitQuery->where('nama_unit', 'like', "%{$search}%"));
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $base = ArchiveTransfer::visibleForUser();

        return Inertia::render('admin/transfers/index', [
            'transfers' => $query->orderByDesc('created_at')->paginate(20)->withQueryString(),
            'filters' => $request->only(['search', 'status']),
            'stats' => [
                'total' => (clone $base)->count(),
                'draft' => (clone $base)->where('status', TransferStatus::Draft->value)->count(),
                'submitted' => (clone $base)->where('status', TransferStatus::Submitted->value)->count(),
                'approved' => (clone $base)->where('status', TransferStatus::Approved->value)->count(),
                'completed' => (clone $base)->where('status', TransferStatus::Completed->value)->count(),
            ],
        ]);
    }

    public function create()
    {
        $this->authorize('create', ArchiveTransfer::class);

        $berkas = ArchiveBerkas::visibleForUser()
            ->where('status', 'active')
            ->whereHas('items')
            ->with([
                'classification:kode_klasifikasi,nama_klasifikasi',
                'unit:kode_unit,nama_unit',
                'retentionSchedule',
            ])
            ->withCount('items')
            ->orderBy('kode_unit')
            ->orderBy('kode_klasifikasi')
            ->get()
            ->filter(fn (ArchiveBerkas $berkas) => $berkas->akhir_retensi_aktif !== null
                && $berkas->akhir_retensi_aktif <= now()->year)
            ->values()
            ->map(fn (ArchiveBerkas $berkas) => [
                'id' => $berkas->id,
                'nomor_berkas' => $berkas->nomor_berkas,
                'nama_berkas' => $berkas->nama_berkas,
                'kode_klasifikasi' => $berkas->kode_klasifikasi,
                'tahun' => $berkas->tahun,
                'kode_unit' => $berkas->kode_unit,
                'jumlah_item' => $berkas->items_count,
                'akhir_retensi_aktif' => $berkas->akhir_retensi_aktif,
                'classification' => $berkas->classification,
                'unit' => $berkas->unit,
                'retention_schedule' => $berkas->retentionSchedule,
            ]);

        return Inertia::render('admin/transfers/create', [
            'berkas' => $berkas,
            'storageLocations' => StorageLocation::where('jenis_lokasi', 'inactive')->orderBy('ruang')->get(['id', 'kode_boks', 'ruang', 'rak', 'box']),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', ArchiveTransfer::class);

        $validated = $request->validate([
            'berkas_ids' => ['required', 'array', 'min:1'],
            'berkas_ids.*' => ['integer', 'exists:archive_berkas,id'],
            'tujuan_storage_location_id' => [
                'required',
                Rule::exists('storage_locations', 'id')->where('jenis_lokasi', 'inactive'),
            ],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ], [
            'tujuan_storage_location_id.exists' => 'Tujuan pemindahan harus boks arsip inaktif.',
        ]);

        $transfer = DB::transaction(function () use ($validated) {
            $berkas = ArchiveBerkas::visibleForUser()
                ->whereIn('id', $validated['berkas_ids'])
                ->with(['items', 'retentionSchedule'])
                ->lockForUpdate()
                ->get();

            if ($berkas->count() !== count(array_unique($validated['berkas_ids']))) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Sebagian berkas tidak ditemukan atau bukan kewenangan Anda.',
                ]);
            }

            if ($berkas->contains(fn (ArchiveBerkas $item) => $item->status !== 'active')) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Hanya berkas aktif yang dapat dipindahkan.',
                ]);
            }

            if ($berkas->contains(fn (ArchiveBerkas $item) => $item->items->isEmpty()
                || $item->akhir_retensi_aktif === null
                || $item->akhir_retensi_aktif > now()->year)) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Berkas harus memiliki isi dan masa retensi aktifnya sudah habis.',
                ]);
            }

            if (Archive::whereIn('berkas_id', $berkas->pluck('id'))->currentlyBorrowed()->exists()) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Berkas berisi arsip yang sedang dipinjam dan belum dapat dipindahkan.',
                ]);
            }

            if ($berkas->pluck('kode_unit')->unique()->count() > 1) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Berkas yang dipindahkan harus berasal dari unit yang sama.',
                ]);
            }

            $transfer = ArchiveTransfer::create([
                'nomor_berita_acara' => ArchiveTransfer::generateNomor(),
                'kode_unit' => $berkas->first()->kode_unit,
                'status' => TransferStatus::Draft->value,
                'tujuan_storage_location_id' => $validated['tujuan_storage_location_id'],
                'catatan' => $validated['catatan'] ?? null,
                'created_by' => auth()->id(),
            ]);

            $transfer->archives()->attach($berkas->flatMap(fn (ArchiveBerkas $item) => $item->items)->pluck('id'));

            return $transfer;
        });

        $this->activityLog->log('create', 'archive_transfers', $transfer, 'Usulan pemindahan '.$transfer->nomor_berita_acara.' dibuat');

        return redirect()->route('admin.transfers.show', $transfer)
            ->with('success', 'Usulan pemindahan arsip inaktif berhasil dibuat');
    }

    public function show(ArchiveTransfer $transfer)
    {
        $this->authorize('view', $transfer);

        $transfer->load([
            'unit',
            'destination',
            'creator',
            'verifier',
            'approver',
            'completer',
            'archives' => fn ($query) => $query->with(['classification', 'unit', 'securityLevel', 'storageLocation', 'retentionSchedule']),
        ]);

        return Inertia::render('admin/transfers/show', [
            'transfer' => $transfer,
        ]);
    }

    public function submit(ArchiveTransfer $transfer)
    {
        $this->authorize('submit', $transfer);

        $transfer->update(['status' => TransferStatus::Submitted->value]);
        $this->activityLog->log('submit', 'archive_transfers', $transfer, 'Pemindahan '.$transfer->nomor_berita_acara.' diajukan');

        return back()->with('success', 'Usulan pemindahan berhasil diajukan');
    }

    public function verify(ArchiveTransfer $transfer)
    {
        $this->authorize('verify', $transfer);

        $transfer->update([
            'status' => TransferStatus::Verified->value,
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        $this->activityLog->log('verify', 'archive_transfers', $transfer, 'Pemindahan '.$transfer->nomor_berita_acara.' diverifikasi');

        return back()->with('success', 'Usulan pemindahan berhasil diverifikasi');
    }

    public function approve(ArchiveTransfer $transfer)
    {
        $this->authorize('approve', $transfer);

        $transfer->update([
            'status' => TransferStatus::Approved->value,
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);
        $this->activityLog->log('approve', 'archive_transfers', $transfer, 'Pemindahan '.$transfer->nomor_berita_acara.' disetujui');

        return back()->with('success', 'Usulan pemindahan berhasil disetujui');
    }

    public function reject(Request $request, ArchiveTransfer $transfer)
    {
        $this->authorize('reject', $transfer);

        $validated = $request->validate(['catatan' => ['nullable', 'string', 'max:1000']]);

        $transfer->update([
            'status' => TransferStatus::Rejected->value,
            'catatan' => $validated['catatan'] ?? $transfer->catatan,
        ]);
        $this->activityLog->log('reject', 'archive_transfers', $transfer, 'Pemindahan '.$transfer->nomor_berita_acara.' ditolak');

        return back()->with('success', 'Usulan pemindahan ditolak');
    }

    public function complete(ArchiveTransfer $transfer)
    {
        $this->authorize('complete', $transfer);

        DB::transaction(function () use ($transfer) {
            $transfer->load('archives.berkas.retentionSchedule');

            $destination = StorageLocation::whereKey($transfer->tujuan_storage_location_id)
                ->where('jenis_lokasi', 'inactive')
                ->lockForUpdate()
                ->first();

            if (! $destination) {
                throw ValidationException::withMessages([
                    'tujuan_storage_location_id' => 'Tujuan pemindahan bukan boks arsip inaktif.',
                ]);
            }

            if (Archive::whereIn('id', $transfer->archives->pluck('id'))->currentlyBorrowed()->exists()) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Ada arsip yang sedang dipinjam. Selesaikan peminjaman sebelum memindahkan.',
                ]);
            }

            $berkas = $transfer->archives->pluck('berkas')->filter()->unique('id');

            if ($berkas->contains(fn (ArchiveBerkas $item) => $item->status !== 'active'
                || $item->akhir_retensi_aktif === null
                || $item->akhir_retensi_aktif > now()->year)) {
                throw ValidationException::withMessages([
                    'berkas_ids' => 'Status atau masa retensi berkas berubah. Perbarui usulan pemindahan.',
                ]);
            }

            $berkas->each(fn (ArchiveBerkas $item) => $item->update([
                'status' => 'inactive',
                'storage_location_id' => $destination->id,
            ]));

            // Arsip lama tanpa berkas tetap dipindahkan per item.
            $transfer->archives->whereNull('berkas_id')->each(fn (Archive $archive) => $archive->update([
                'status' => ArchiveStatus::Inactive,
                'storage_location_id' => $destination->id,
            ]));

            $transfer->update([
                'status' => TransferStatus::Completed->value,
                'tanggal_pindah' => now()->toDateString(),
                'completed_by' => auth()->id(),
                'completed_at' => now(),
            ]);
        });

        $this->activityLog->log('complete', 'archive_transfers', $transfer, 'Pemindahan '.$transfer->nomor_berita_acara.' dilaksanakan');

        return back()->with('success', 'Arsip berhasil dipindahkan menjadi inaktif');
    }

    public function cetak(ArchiveTransfer $transfer)
    {
        $this->authorize('view', $transfer);

        $transfer->load([
            'unit',
            'destination',
            'creator',
            'verifier',
            'approver',
            'completer',
            'archives.classification',
            'archives.unit',
        ]);

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.berita-acara-pemindahan', ['transfer' => $transfer])->render());
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$transfer->nomor_berita_acara.'.pdf"',
        ]);
    }
}
