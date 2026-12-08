<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreArchiveRequest;
use App\Http\Requests\UpdateArchiveRequest;
use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Services\ActivityLogService;
use App\Services\ArchiveCategoryService;
use App\Services\ArchivePemberkasanService;
use App\Services\NotificationService;
use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class ArchiveController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
        private readonly ArchiveCategoryService $categoryService,
        private readonly ArchivePemberkasanService $pemberkasan,
    ) {}

    public function generateNumber()
    {
        $kodeKlasifikasi = request('kode_klasifikasi');

        if (! $kodeKlasifikasi) {
            return response()->json(['number' => '']);
        }

        $tahunBerjalan = (int) date('Y');

        $lastUrut = DB::transaction(function () use ($kodeKlasifikasi, $tahunBerjalan) {
            return Archive::where('kode_klasifikasi', $kodeKlasifikasi)
                ->whereYear('created_at', $tahunBerjalan)
                ->withTrashed()
                ->lockForUpdate()
                ->max('nomor_urut') ?? 0;
        });

        return response()->json([
            'number' => $kodeKlasifikasi.'/'.$tahunBerjalan.'/'.str_pad($lastUrut + 1, 3, '0', STR_PAD_LEFT),
        ]);
    }

    public function index()
    {
        $archives = $this->filteredArchives()
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/archives/index', [
            'archives' => $archives,
            'filters' => request()->only(['search', 'status', 'unit', 'tahun', 'kode_klasifikasi', 'kategori_arsip', 'tanpa_berkas']),
            'stats' => $this->archiveStats(),
            'unitsList' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'tahunList' => Archive::visibleForUser()->select('tahun')->distinct()->orderBy('tahun', 'desc')->pluck('tahun'),
            'classificationsList' => ArchiveClassification::where('is_active', true)->orderBy('kode_klasifikasi')->get(['kode_klasifikasi', 'nama_klasifikasi']),
            'kategoriList' => ['biasa', 'vital', 'terjaga'],
        ]);
    }

    /**
     * @return Builder<Archive>
     */
    private function filteredArchives(): Builder
    {
        $query = Archive::select([
            'id', 'berkas_id', 'nomor_item', 'nomor_arsip', 'judul_arsip', 'status', 'tahun',
            'kode_klasifikasi', 'kode_unit', 'created_by', 'storage_location_id', 'jumlah_berkas',
            'satuan', 'keterangan', 'kategori_arsip', 'retention_schedule_id', 'created_at', 'deleted_at',
        ])
            ->with([
                'classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']),
                'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']),
                'securityLevel' => fn ($q) => $q->select(['id', 'nama_tingkat']),
                'creator' => fn ($q) => $q->select(['id', 'name']),
                'storageLocation' => fn ($q) => $q->select(['id', 'kode_boks', 'ruang', 'rak', 'box']),
                'berkas' => fn ($q) => $q->select(['id', 'nomor_berkas', 'nama_berkas']),
                'retentionSchedule' => fn ($q) => $q->select(['id', 'retensi_aktif_tahun']),
            ]);
        $this->applyArchiveVisibilityScope($query);

        if ($search = request('search')) {
            $query->search($search);
        }

        if ($status = request('status')) {
            if ($status === 'vital') {
                $query->where('kategori_arsip', 'vital');
            } else {
                $query->where('status', $status);
            }
        } else {
            // Arsip permanen sudah diserahkan dan tidak lagi dihitung sebagai stok aktif.
            $query->where('status', '!=', ArchiveStatus::Permanent->value);
        }

        if ($unit = request('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = request('tahun')) {
            $query->where('tahun', $tahun);
        }

        if ($kodeKlasifikasi = request('kode_klasifikasi')) {
            $query->where('kode_klasifikasi', $kodeKlasifikasi);
        }

        if ($kategori = request('kategori_arsip')) {
            $query->where('kategori_arsip', $kategori);
        }

        if (request()->boolean('tanpa_berkas')) {
            $query->whereNull('berkas_id');
        }

        return $query;
    }

    public function exportExcel()
    {
        abort_unless(request()->user()->can('archives.export'), 403);

        $archives = $this->filteredArchives()->orderBy('kode_unit')->orderBy('kode_klasifikasi')->get();

        $path = tempnam(sys_get_temp_dir(), 'arsip-');
        $filename = 'daftar-arsip-'.now()->format('Y-m-d-His').'.xlsx';

        $writer = new Writer;
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues([
            'No', 'Kode Klasifikasi', 'Nomor Berkas', 'Nama Berkas', 'Nomor Item Arsip',
            'Uraian Informasi Arsip', 'Jumlah', 'Tahun', 'Akhir Retensi Aktif',
            'Klasifikasi Keamanan', 'Lokasi Simpan', 'Unit Pengolah',
        ], (new Style)->setFontBold()));

        foreach ($archives->values() as $index => $archive) {
            $writer->addRow(Row::fromValues([
                $index + 1,
                $archive->kode_klasifikasi,
                $archive->berkas?->nomor_berkas ?? $archive->nomor_arsip,
                $archive->berkas?->nama_berkas ?? $archive->judul_arsip,
                $archive->nomor_item,
                $archive->judul_arsip,
                trim($archive->jumlah_berkas.' '.$archive->satuan),
                $archive->tahun,
                $archive->retentionSchedule ? $archive->tahun + $archive->retentionSchedule->retensi_aktif_tahun : null,
                $archive->securityLevel?->nama_tingkat ?? '-',
                $archive->storageLocation?->display_name ?? '-',
                $archive->unit?->nama_unit ?? $archive->kode_unit,
            ]));
        }

        $writer->close();

        $this->activityLog->log('export_excel', 'archives', request()->user(), 'Daftar arsip diekspor');

        return response()->download($path, $filename)->deleteFileAfterSend(true);
    }

    public function aktif()
    {
        $query = Archive::select(['id', 'nomor_arsip', 'judul_arsip', 'status', 'tahun', 'kode_klasifikasi', 'kode_unit', 'created_by', 'storage_location_id', 'jumlah_berkas', 'satuan', 'keterangan', 'created_at', 'deleted_at'])
            ->where('status', ArchiveStatus::Active)
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'securityLevel' => fn ($q) => $q->select(['id', 'nama_tingkat']), 'creator' => fn ($q) => $q->select(['id', 'name']), 'storageLocation' => fn ($q) => $q->select(['id', 'kode_boks', 'ruang', 'rak', 'box'])])
            ->orderBy('created_at', 'desc');
        $this->applyArchiveVisibilityScope($query);

        if ($search = request('search')) {
            $query->search($search);
        }

        if ($unit = request('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = request('tahun')) {
            $query->where('tahun', $tahun);
        }

        $archives = $query->paginate(20)->withQueryString();

        return Inertia::render('admin/archives/aktif', [
            'archives' => $archives,
            'filters' => request()->only(['search', 'unit', 'tahun']),
            'stats' => $this->archiveStats(),
            'unitsList' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'tahunList' => Archive::visibleForUser()->select('tahun')->distinct()->orderBy('tahun', 'desc')->pluck('tahun'),
        ]);
    }

    public function inaktif()
    {
        $query = Archive::select(['id', 'nomor_arsip', 'judul_arsip', 'status', 'tahun', 'kode_klasifikasi', 'kode_unit', 'created_by', 'storage_location_id', 'jumlah_berkas', 'satuan', 'keterangan', 'created_at', 'deleted_at'])
            ->where('status', ArchiveStatus::Inactive)
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'securityLevel' => fn ($q) => $q->select(['id', 'nama_tingkat']), 'creator' => fn ($q) => $q->select(['id', 'name']), 'storageLocation' => fn ($q) => $q->select(['id', 'kode_boks', 'ruang', 'rak', 'box'])])
            ->orderBy('created_at', 'desc');
        $this->applyArchiveVisibilityScope($query);

        if ($search = request('search')) {
            $query->search($search);
        }

        if ($unit = request('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = request('tahun')) {
            $query->where('tahun', $tahun);
        }

        $archives = $query->paginate(20)->withQueryString();

        return Inertia::render('admin/archives/inaktif', [
            'archives' => $archives,
            'filters' => request()->only(['search', 'unit', 'tahun']),
            'stats' => $this->archiveStats(),
            'unitsList' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'tahunList' => Archive::visibleForUser()->select('tahun')->distinct()->orderBy('tahun', 'desc')->pluck('tahun'),
        ]);
    }

    public function cetakDaftar(string $status)
    {
        $archiveStatus = match ($status) {
            'aktif' => ArchiveStatus::Active,
            'inaktif' => ArchiveStatus::Inactive,
            'semua' => null,
            default => abort(404),
        };

        $query = Archive::select(['id', 'nomor_arsip', 'judul_arsip', 'status', 'tahun', 'kode_klasifikasi', 'kode_unit', 'jumlah_berkas', 'satuan', 'keterangan'])
            ->when($archiveStatus, fn ($q) => $q->where('status', $archiveStatus))
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit'])])
            ->orderBy('kode_unit')
            ->orderBy('kode_klasifikasi')
            ->orderBy('nomor_arsip');
        $this->applyArchiveVisibilityScope($query);

        if ($search = request('search')) {
            $query->search($search);
        }

        if ($unit = request('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = request('tahun')) {
            $query->where('tahun', $tahun);
        }

        $archives = $query->get();

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.daftar-arsip', [
            'archives' => $archives,
            'status' => $status,
            'unitName' => $unit ? Unit::where('kode_unit', $unit)->value('nama_unit') : null,
            'tahun' => $tahun,
        ])->render());
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        $filename = 'daftar-arsip-'.$status.'-'.date('Y-m-d').'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function create()
    {
        return redirect()->route('admin.berkas.create')
            ->with('success', 'Pembuatan arsip dilakukan melalui berkas. Buat berkas terlebih dahulu, lalu tambahkan isi berkas.');
    }

    public function store(StoreArchiveRequest $request)
    {
        $validated = $request->validated();
        $data = $this->resolveRetentionStatus(Arr::except($validated, ['files', 'register_as_vital', 'berkas_id']));
        $kategori = $data['kategori_arsip'] ?? null;

        $archive = DB::transaction(function () use ($request, $validated, $data, $kategori) {
            $berkas = $this->resolveBerkas($validated['berkas_id'] ?? null, $data, $kategori);
            $kategori = $berkas->kategori_arsip;

            $data = array_merge($data, [
                'kategori_arsip' => $kategori,
                'kode_klasifikasi' => $berkas->kode_klasifikasi,
                'kode_unit' => $berkas->kode_unit,
                'tahun' => $berkas->tahun,
                'retention_schedule_id' => $berkas->retention_schedule_id,
                'storage_location_id' => $berkas->storage_location_id ?? $data['storage_location_id'],
            ]);

            // Isi berkas selalu mengikuti status wadahnya, termasuk saat berkas baru dibuat.
            $data['status'] = $berkas->status;
            $archive = Archive::create(array_merge(
                $data,
                [
                    'berkas_id' => $berkas->id,
                    'created_by' => auth()->id(),
                ]
            ));

            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $uploadedFile) {
                    $originalName = pathinfo($uploadedFile->getClientOriginalName(), PATHINFO_FILENAME);
                    $extension = $uploadedFile->getClientOriginalExtension();
                    $storedName = now()->format('Ymd_His').'_'.$originalName.($extension ? '.'.$extension : '');
                    $filePath = $uploadedFile->storeAs('archives/'.$archive->id, $storedName);
                    $lastUrutan = $archive->files()->max('urutan');

                    $archive->files()->create([
                        'nama_file' => $uploadedFile->getClientOriginalName(),
                        'file_path' => $filePath,
                        'mime_type' => $uploadedFile->getMimeType(),
                        'file_size' => $uploadedFile->getSize(),
                        'file_hash' => hash_file('sha256', $uploadedFile->getRealPath()),
                        'original_name' => $uploadedFile->getClientOriginalName(),
                        'disk' => config('filesystems.default'),
                        'is_primary' => $lastUrutan === null,
                        'urutan' => $lastUrutan !== null ? $lastUrutan + 1 : 0,
                        'uploaded_by' => auth()->id(),
                    ]);
                }
            }

            if ($kategori === 'vital') {
                $this->categoryService->registerVital($archive, $data);
            }

            if ($kategori === 'terjaga') {
                $this->categoryService->registerGuarded($archive, $data);
            }

            return $archive;
        });

        $this->activityLog->log('create', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' created');

        return redirect()->route('admin.archives.index')
            ->with('success', 'Arsip berhasil ditambahkan');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function resolveBerkas(?int $berkasId, array $data, ?string $kategori): ArchiveBerkas
    {
        if ($berkasId) {
            $berkas = ArchiveBerkas::visibleForUser()->findOrFail($berkasId);

            if ($kategori !== null && $berkas->kategori_arsip !== $kategori) {
                throw ValidationException::withMessages(['berkas_id' => 'Kategori arsip harus sama dengan kategori berkas.']);
            }

            return $berkas;
        }

        return $this->pemberkasan->createFromArchiveData($data, auth()->id());
    }

    public function publicShow(Archive $archive)
    {
        $archive->load(['classification', 'securityLevel', 'unit']);

        return Inertia::render('public/archives/show', [
            'archive' => $archive,
        ]);
    }

    public function show(Archive $archive)
    {
        $this->authorize('view', $archive);

        $archive->load([
            'classification', 'unit', 'securityLevel', 'creator', 'verifier',
            'files', 'tags', 'storageLocation', 'retentionSchedule',
            'borrows.peminjam', 'borrows.penyetuju',
            'disposals.creator',
            'digitizations.creator',
            'locations',
            'vitalRegister',
            'berkas:id,nomor_berkas,nama_berkas',
        ]);

        $user = request()->user();

        return Inertia::render('admin/archives/show', [
            'archive' => $archive,
            'berkasOptions' => $archive->berkas_id
                ? []
                : ArchiveBerkas::visibleForUser()
                    ->where('kode_unit', $archive->kode_unit)
                    ->orderBy('nomor_berkas')
                    ->get(['id', 'nomor_berkas', 'nama_berkas']),
            'can' => [
                'verify' => $user->can('verify', $archive),
                'approve' => $user->can('approve', $archive),
                'reject' => $user->can('approve', $archive),
                'changeStatus' => $user->can('changeStatus', $archive),
                'download' => $user->can('download', $archive),
                'delete' => $user->can('delete', $archive),
                'update' => $user->can('update', $archive),
                'vital_create' => $user->can('vital_archives.create'),
            ],
        ]);
    }

    public function attachBerkas(Request $request, Archive $archive)
    {
        $this->authorize('update', $archive);

        if ($archive->berkas_id) {
            return back()->with('error', 'Arsip sudah berada dalam berkas.');
        }

        $validated = $request->validate([
            'berkas_id' => ['required', 'integer', 'exists:archive_berkas,id'],
        ]);

        $berkas = ArchiveBerkas::visibleForUser()
            ->where('kode_unit', $archive->kode_unit)
            ->findOrFail($validated['berkas_id']);

        if ($berkas->kategori_arsip !== $archive->kategori_arsip) {
            throw ValidationException::withMessages(['berkas_id' => 'Kategori arsip harus sama dengan kategori berkas.']);
        }

        $archive->update([
            'berkas_id' => $berkas->id,
            'nomor_item' => (int) Archive::withTrashed()->where('berkas_id', $berkas->id)->max('nomor_item') + 1,
            'kode_klasifikasi' => $berkas->kode_klasifikasi,
            'kode_unit' => $berkas->kode_unit,
            'tahun' => $berkas->tahun,
            'retention_schedule_id' => $berkas->retention_schedule_id,
            'storage_location_id' => $berkas->storage_location_id,
            'status' => $berkas->status,
        ]);

        $this->activityLog->log('update', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' dimasukkan ke berkas '.$berkas->nomor_berkas);

        return back()->with('success', 'Arsip berhasil dimasukkan ke berkas '.$berkas->nomor_berkas.'.');
    }

    public function qrData(Archive $archive)
    {
        $this->authorize('view', $archive);

        $url = route('public.archives.show', $archive);
        $qrData = "{$url}";

        $options = new QROptions;
        $options->outputBase64 = false;
        $options->svgAddXmlHeader = false;
        $options->eccLevel = 2;
        $options->addQuietzone = true;
        $options->quietzoneSize = 2;
        $qrSvg = (new QRCode($options))->render($qrData);

        return response()->json(['qr_svg' => $qrSvg]);
    }

    public function edit(Archive $archive)
    {
        $this->authorize('view', $archive);

        return Inertia::render('admin/archives/edit', [
            'archive' => $archive->load('files'),
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'securityLevels' => SecurityLevel::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
            'storageLocations' => StorageLocation::orderBy('ruang')->get(),
            'retentionSchedules' => RetentionSchedule::with('classification')->where('is_active', true)->get(),
        ]);
    }

    public function update(UpdateArchiveRequest $request, Archive $archive)
    {
        $data = $this->resolveRetentionStatus($request->validated());
        $old = $archive->toArray();

        $berkas = $archive->berkas_id
            ? ArchiveBerkas::withTrashed()->find($archive->berkas_id)
            : null;

        if ($berkas) {
            $data['status'] = $berkas->status;
        }

        $this->ensureLocationMatchesStatus($data['status'], $data['storage_location_id'] ?? null);

        DB::transaction(function () use ($archive, $data, $berkas) {
            // Update this item first so the berkas observer does not record its history twice.
            $archive->update($data);

            if ($berkas && (int) $data['storage_location_id'] !== (int) $berkas->storage_location_id) {
                $berkas->update(['storage_location_id' => $data['storage_location_id']]);
            }
        });

        $this->activityLog->log('update', 'archives', $archive, 'Arsip updated', $old, $archive->toArray());

        return redirect()->route('admin.archives.index')
            ->with('success', 'Arsip berhasil diperbarui');
    }

    public function destroy(Archive $archive)
    {
        $this->authorize('delete', $archive);
        $this->activityLog->log('delete', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' deleted');
        $archive->delete();

        return redirect()->route('admin.archives.index')
            ->with('success', 'Arsip berhasil dihapus');
    }

    public function verify(Archive $archive)
    {
        $this->authorize('verify', $archive);

        if ($blocked = $this->statusChangeBlockedByBerkas($archive)) {
            return $blocked;
        }

        $archive->update([
            'status' => ArchiveStatus::Verification,
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        $this->activityLog->log('verify', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' verified');
        $this->notification->archiveVerified($archive);

        return back()->with('success', 'Arsip berhasil diverifikasi');
    }

    public function approve(Archive $archive)
    {
        $this->authorize('approve', $archive);

        if ($blocked = $this->statusChangeBlockedByBerkas($archive)) {
            return $blocked;
        }

        $archive->loadMissing('retentionSchedule');
        $status = $archive->retentionSchedule?->statusForYear($archive->tahun) ?? ArchiveStatus::Active;
        $archive->update(['status' => $status]);
        $this->activityLog->log('approve', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' approved');
        $this->notification->archiveApproved($archive);

        return back()->with('success', 'Arsip berhasil disetujui');
    }

    public function reject(Archive $archive)
    {
        $this->authorize('approve', $archive);

        if ($blocked = $this->statusChangeBlockedByBerkas($archive)) {
            return $blocked;
        }

        $archive->update(['status' => ArchiveStatus::Draft]);
        $this->activityLog->log('reject', 'archives', $archive, 'Arsip '.$archive->nomor_arsip.' rejected');
        $this->notification->archiveRejected($archive);

        return back()->with('success', 'Arsip berhasil ditolak');
    }

    public function changeStatus(Archive $archive, string $status)
    {
        $this->authorize('changeStatus', $archive);

        if ($blocked = $this->statusChangeBlockedByBerkas($archive)) {
            return $blocked;
        }

        if (! in_array($archive->status, [ArchiveStatus::Draft, ArchiveStatus::Active, ArchiveStatus::Inactive, ArchiveStatus::Verification], true)) {
            return back()->with('error', 'Status arsip yang sudah final tidak dapat diubah.');
        }

        // Pemusnahan dan penyerahan hanya lewat alur disposal, bukan ubah status manual.
        if (! in_array($status, [ArchiveStatus::Active->value, ArchiveStatus::Inactive->value], true)) {
            return back()->with('error', 'Status arsip hanya dapat diubah antara aktif dan inaktif.');
        }

        if ($status === ArchiveStatus::Inactive->value && $archive->isCurrentlyBorrowed()) {
            return back()->with('error', 'Arsip sedang dipinjam dan tidak dapat dinonaktifkan.');
        }

        $this->ensureLocationMatchesStatus($status, $archive->storage_location_id);

        $archive->update(['status' => $status]);
        $this->activityLog->log('change_status', 'archives', $archive, 'Status changed to '.$status);

        return back()->with('success', 'Status arsip berhasil diubah');
    }

    public function download(Archive $archive)
    {
        $this->authorize('download', $archive);
        $primaryFile = $archive->files()->where('is_primary', true)->first();
        if (! $primaryFile) {
            return back()->with('error', 'Tidak ada file untuk diunduh');
        }
        $disk = $primaryFile->disk ?? config('filesystems.default');
        if (! Storage::disk($disk)->exists($primaryFile->file_path)) {
            return back()->with('error', 'File fisik tidak ditemukan di penyimpanan.');
        }
        $this->activityLog->log('download', 'archives', $archive, 'File downloaded');

        return response()->download(Storage::disk($disk)->path($primaryFile->file_path));
    }

    public function generateQr(Archive $archive)
    {
        $this->authorize('view', $archive);
        $archive->load(['classification', 'unit', 'securityLevel', 'creator']);
        $url = route('public.archives.show', $archive);
        $qrData = "{$url}";

        $options = new QROptions;
        $options->outputBase64 = false;
        $options->svgAddXmlHeader = false;
        $options->eccLevel = 2;
        $options->addQuietzone = true;
        $options->quietzoneSize = 2;
        $qrSvg = (new QRCode($options))->render($qrData);

        $this->activityLog->log('generate_qr', 'archives', $archive, 'QR Code generated for '.$archive->nomor_arsip);

        return Inertia::render('admin/archives/qr', [
            'archive' => $archive,
            'qr_svg' => $qrSvg,
        ]);
    }

    public function exportPdf(Archive $archive)
    {
        $this->authorize('download', $archive);
        $archive->load(['classification', 'unit', 'securityLevel', 'creator', 'files', 'tags', 'storageLocation', 'retentionSchedule']);

        $qrSvg = $this->generateQrSvg($archive);
        $html = view('exports.archive-pdf', ['archive' => $archive, 'qrSvg' => $qrSvg])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isRemoteEnabled', false);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'arsip-'.$archive->nomor_arsip.'.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    private function generateQrSvg(Archive $archive): string
    {
        $url = route('public.archives.show', $archive);
        $options = new QROptions;
        $options->outputInterface = QRGdImagePNG::class;
        $options->outputBase64 = true;
        $options->eccLevel = 2;
        $options->addQuietzone = true;
        $options->quietzoneSize = 2;

        return (new QRCode($options))->render($url);
    }

    private function applyArchiveVisibilityScope($query)
    {
        $query->visibleForUser();
    }

    private function statusChangeBlockedByBerkas(Archive $archive): ?RedirectResponse
    {
        if (! $archive->berkas_id) {
            return null;
        }

        return back()->with('error', 'Status arsip mengikuti berkas induk. Ubah status melalui halaman berkas.');
    }

    private function ensureLocationMatchesStatus(string $status, ?int $storageLocationId): void
    {
        if ($status === 'draft' || ! $storageLocationId) {
            return;
        }

        $jenis = StorageLocation::whereKey($storageLocationId)->value('jenis_lokasi');

        if ($jenis === $status) {
            return;
        }

        throw ValidationException::withMessages([
            'storage_location_id' => match ($jenis) {
                'active' => 'Arsip inaktif harus disimpan di boks arsip inaktif.',
                'inactive' => 'Arsip aktif harus disimpan di boks arsip aktif.',
                default => 'Lokasi simpan tidak valid.',
            },
        ]);
    }

    /**
     * Tentukan status aktif/inaktif dari masa retensi aktif dan tahun arsip.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function resolveRetentionStatus(array $data): array
    {
        $current = $data['status'] ?? null;

        if (! in_array($current, [ArchiveStatus::Active->value, ArchiveStatus::Inactive->value], true)) {
            return $data;
        }

        $schedule = empty($data['retention_schedule_id'])
            ? null
            : RetentionSchedule::find($data['retention_schedule_id']);

        $status = $schedule?->statusForYear(isset($data['tahun']) ? (int) $data['tahun'] : null);

        if ($status) {
            $data['status'] = $status->value;
        }

        return $data;
    }

    private function archiveStats(): array
    {
        $query = Archive::selectRaw('
                sum(case when status != ? then 1 else 0 end) as total,
                sum(case when status = ? then 1 else 0 end) as active,
                sum(case when status = ? then 1 else 0 end) as inactive,
                sum(case when status = ? then 1 else 0 end) as draft,
                sum(case when status = ? then 1 else 0 end) as verification,
                sum(case when kategori_arsip = ? then 1 else 0 end) as vital
            ', [
            ArchiveStatus::Permanent->value,
            ArchiveStatus::Active->value,
            ArchiveStatus::Inactive->value,
            ArchiveStatus::Draft->value,
            ArchiveStatus::Verification->value,
            'vital',
        ]);
        $this->applyArchiveVisibilityScope($query);
        $counts = $query->first();

        return [
            'total' => (int) ($counts->total ?? 0),
            'active' => (int) ($counts->active ?? 0),
            'inactive' => (int) ($counts->inactive ?? 0),
            'draft' => (int) ($counts->draft ?? 0),
            'verification' => (int) ($counts->verification ?? 0),
            'vital' => (int) ($counts->vital ?? 0),
        ];
    }
}
