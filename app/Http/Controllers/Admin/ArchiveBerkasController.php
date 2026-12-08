<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Services\ActivityLogService;
use App\Services\ArchiveCategoryService;
use Dompdf\Dompdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Writer;

class ArchiveBerkasController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly ArchiveCategoryService $categoryService,
    ) {}

    public function index(Request $request)
    {
        abort_unless($request->user()->can('archives.view'), 403);

        $query = ArchiveBerkas::withCount('items')
            ->with([
                'classification:id,kode_klasifikasi,nama_klasifikasi',
                'unit:kode_unit,nama_unit',
                'securityLevel:id,nama_tingkat',
                'storageLocation:id,kode_boks,ruang,rak,box',
                'retentionSchedule',
            ])
            ->visibleForUser()
            ->search($request->get('search'))
            ->orderByDesc('created_at');

        if ($unit = $request->get('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = $request->get('tahun')) {
            $query->where('tahun', $tahun);
        }

        if ($kategori = $request->get('kategori')) {
            $query->where('kategori_arsip', $kategori);
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $base = ArchiveBerkas::visibleForUser();

        return Inertia::render('admin/berkas/index', [
            'berkas' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only(['search', 'unit', 'tahun', 'kategori', 'status']),
            'stats' => [
                'total' => (clone $base)->count(),
                'active' => (clone $base)->where('status', 'active')->count(),
                'inactive' => (clone $base)->where('status', 'inactive')->count(),
                'vital' => (clone $base)->where('kategori_arsip', 'vital')->count(),
                'total_items' => Archive::visibleForUser()->whereNotNull('berkas_id')->count(),
            ],
            'unitsList' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'tahunList' => ArchiveBerkas::visibleForUser()->select('tahun')->distinct()->orderBy('tahun', 'desc')->pluck('tahun'),
        ]);
    }

    public function itemsIndex(Request $request)
    {
        abort_unless($request->user()->can('archives.view'), 403);

        $query = Archive::with([
            'berkas:id,nomor_berkas,nama_berkas',
            'classification:id,kode_klasifikasi,nama_klasifikasi',
            'unit:kode_unit,nama_unit',
            'securityLevel:id,nama_tingkat',
        ])
            ->whereNotNull('berkas_id')
            ->visibleForUser()
            ->orderByDesc('created_at');

        if ($search = $request->get('search')) {
            $query->search($search);
        }

        if ($unit = $request->get('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = $request->get('tahun')) {
            $query->where('tahun', $tahun);
        }

        if ($berkasId = $request->get('berkas_id')) {
            $query->where('berkas_id', $berkasId);
        }

        return Inertia::render('admin/berkas/items', [
            'items' => $query->paginate(20)->withQueryString(),
            'filters' => $request->only(['search', 'unit', 'tahun', 'berkas_id']),
            'unitsList' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'tahunList' => Archive::visibleForUser()->select('tahun')->distinct()->orderBy('tahun', 'desc')->pluck('tahun'),
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()->can('archives.create'), 403);

        return Inertia::render('admin/berkas/create', $this->formOptions($request));
    }

    public function store(Request $request)
    {
        abort_unless($request->user()->can('archives.create'), 403);

        $validated = $request->validate([
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'nama_berkas' => ['required', 'string', 'max:255'],
            'tahun' => ['required', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'security_level_id' => ['required', 'exists:security_levels,id'],
            'storage_location_id' => [
                Rule::requiredIf(fn () => ($request->input('status') ?? 'active') !== 'draft'),
                'nullable',
                'exists:storage_locations,id',
            ],
            'retention_schedule_id' => ['nullable', 'exists:retention_schedules,id'],
            'nomor_map' => ['nullable', 'string', 'max:100'],
            'kategori_arsip' => ['nullable', 'string', 'in:biasa,vital,terjaga'],
            'status' => ['nullable', 'string', 'in:draft,active,inactive'],
            'keterangan' => ['nullable', 'string'],
        ]);

        $this->ensureLocationMatchesStatus($validated['status'] ?? 'active', $validated['storage_location_id'] ?? null);

        $berkas = ArchiveBerkas::create(array_merge(
            ArchiveBerkas::generateNomor($validated['kode_klasifikasi'], (int) $validated['tahun']),
            $validated,
            [
                'kategori_arsip' => $validated['kategori_arsip'] ?? 'biasa',
                'status' => $validated['status'] ?? 'active',
                'created_by' => $request->user()->id,
            ]
        ));

        $this->activityLog->log('create', 'archive_berkas', $berkas, 'Berkas '.$berkas->nomor_berkas.' created');

        return redirect()->route('admin.berkas.show', $berkas)
            ->with('success', 'Berkas berhasil dibuat. Silakan tambahkan isi berkas.');
    }

    public function show(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.view'), 403);
        $this->ensureVisible($request, $berkas);

        $berkas->load([
            'classification',
            'unit',
            'securityLevel',
            'storageLocation',
            'retentionSchedule',
            'creator',
            'items' => fn ($q) => $q->with(['classification', 'securityLevel', 'files']),
        ]);

        return Inertia::render('admin/berkas/show', array_merge($this->formOptions($request), [
            'berkas' => $berkas,
        ]));
    }

    public function edit(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.update'), 403);
        $this->ensureVisible($request, $berkas);

        return Inertia::render('admin/berkas/edit', array_merge($this->formOptions($request), [
            'berkas' => $berkas,
            'hasItems' => $berkas->items()->exists(),
        ]));
    }

    public function update(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.update'), 403);
        $this->ensureVisible($request, $berkas);

        // Isi berkas mewarisi klasifikasi/unit/tahun/JRA, jadi kunci field itu setelah ada isi.
        if ($berkas->items()->exists()) {
            $request->merge([
                'kode_klasifikasi' => $berkas->kode_klasifikasi,
                'kode_unit' => $berkas->kode_unit,
                'tahun' => $berkas->tahun,
                'retention_schedule_id' => $berkas->retention_schedule_id,
            ]);
        }

        $validated = $request->validate([
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'nama_berkas' => ['required', 'string', 'max:255'],
            'tahun' => ['required', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'security_level_id' => ['required', 'exists:security_levels,id'],
            'storage_location_id' => [
                Rule::requiredIf(fn () => ($request->input('status') ?? $berkas->status) !== 'draft'),
                'nullable',
                'exists:storage_locations,id',
            ],
            'retention_schedule_id' => ['nullable', 'exists:retention_schedules,id'],
            'nomor_map' => ['nullable', 'string', 'max:100'],
            'kategori_arsip' => ['nullable', 'string', 'in:biasa,vital,terjaga'],
            'status' => ['nullable', 'string', 'in:draft,active,inactive'],
            'keterangan' => ['nullable', 'string'],
        ]);

        $this->ensureLocationMatchesStatus($validated['status'] ?? $berkas->status, $validated['storage_location_id'] ?? null);

        if ($berkas->status === 'inactive' && ($validated['status'] ?? $berkas->status) !== 'inactive') {
            return back()->with('error', 'Berkas inaktif sudah ditutup dan tidak dapat dibuka kembali.');
        }

        $targetStatus = $validated['status'] ?? $berkas->status;
        if ($targetStatus === 'inactive' && Archive::where('berkas_id', $berkas->id)->currentlyBorrowed()->exists()) {
            return back()->with('error', 'Berkas berisi arsip yang sedang dipinjam dan belum dapat dinonaktifkan.');
        }

        $berkas->update($validated);

        $this->activityLog->log('update', 'archive_berkas', $berkas, 'Berkas '.$berkas->nomor_berkas.' updated');

        return redirect()->route('admin.berkas.show', $berkas)
            ->with('success', 'Berkas berhasil diperbarui');
    }

    public function destroy(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.delete'), 403);
        $this->ensureVisible($request, $berkas);

        if ($berkas->items()->exists()) {
            return back()->with('error', 'Berkas masih memiliki isi. Hapus isi berkas terlebih dahulu.');
        }

        $berkas->delete();
        $this->activityLog->log('delete', 'archive_berkas', $berkas, 'Berkas '.$berkas->nomor_berkas.' deleted');

        return redirect()->route('admin.berkas.index')
            ->with('success', 'Berkas berhasil dihapus');
    }

    public function storeItem(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.create'), 403);
        $this->ensureVisible($request, $berkas);

        if ($berkas->status === 'inactive') {
            return back()->with('error', 'Berkas inaktif sudah ditutup dan tidak dapat ditambah isi.');
        }

        $kategori = $berkas->kategori_arsip;

        $validated = $request->validate([
            'judul_arsip' => ['required', 'string', 'max:255'],
            'uraian' => ['nullable', 'string'],
            'tanggal_naskah' => ['required', 'date'],
            'jumlah_berkas' => ['required', 'integer', 'min:1'],
            'satuan' => ['required', 'string', 'max:50'],
            'security_level_id' => ['required', 'exists:security_levels,id'],
            'tingkat_perkembangan' => ['nullable', 'string', 'in:asli,salinan,tembusan'],
            'keterangan' => ['nullable', 'string'],
            'media_simpan' => [Rule::requiredIf($kategori === 'vital'), 'nullable', 'string', 'max:100'],
            'metode_pelindungan' => [Rule::requiredIf($kategori === 'vital'), 'nullable', 'array'],
            'metode_pelindungan.*' => ['string', 'in:duplication,dispersal,digitization,insurance,special_storage'],
            'lokasi_simpan_khusus' => ['nullable', 'string', 'max:255'],
            'status_hukum' => ['nullable', 'string', 'max:100'],
            'jangka_simpan' => ['nullable', 'string', 'max:100'],
            'kategori_terjaga' => [
                Rule::requiredIf($kategori === 'terjaga'),
                'nullable',
                'string',
                'in:kependudukan,kewilayahan,kepulauan,perbatasan,perjanjian_internasional,kontrak_karya,masalah_pemerintahan_strategis',
            ],
            'dasar_penetapan' => ['nullable', 'string'],
            'files' => [
                'nullable',
                'array',
                Rule::requiredIf(in_array($kategori, ['vital', 'terjaga'], true)),
            ],
            'files.*' => ['nullable', 'file', 'max:102400'],
        ]);

        $archive = DB::transaction(function () use ($request, $berkas, $validated, $kategori) {
            $archive = Archive::create([
                'berkas_id' => $berkas->id,
                'kode_klasifikasi' => $berkas->kode_klasifikasi,
                'judul_arsip' => $validated['judul_arsip'],
                'uraian' => $validated['uraian'] ?? null,
                'tahun' => (int) date('Y', strtotime($validated['tanggal_naskah'])),
                'tanggal_naskah' => $validated['tanggal_naskah'],
                'kode_unit' => $berkas->kode_unit,
                'security_level_id' => $validated['security_level_id'],
                'storage_location_id' => $berkas->storage_location_id,
                'retention_schedule_id' => $berkas->retention_schedule_id,
                'status' => $berkas->status,
                'kategori_arsip' => $kategori,
                'jumlah_berkas' => $validated['jumlah_berkas'],
                'satuan' => $validated['satuan'],
                'tingkat_perkembangan' => $validated['tingkat_perkembangan'] ?? 'asli',
                'keterangan' => $validated['keterangan'] ?? null,
                'media_simpan' => $validated['media_simpan'] ?? null,
                'metode_pelindungan' => $validated['metode_pelindungan'] ?? null,
                'lokasi_simpan_khusus' => $validated['lokasi_simpan_khusus'] ?? null,
                'status_hukum' => $validated['status_hukum'] ?? null,
                'jangka_simpan' => $validated['jangka_simpan'] ?? null,
                'kategori_terjaga' => $validated['kategori_terjaga'] ?? null,
                'dasar_penetapan' => $validated['dasar_penetapan'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            if ($request->hasFile('files')) {
                $this->storeFiles($archive, $request->file('files'));
            }

            if ($kategori === 'vital') {
                $this->categoryService->registerVital($archive, $validated);
            }

            if ($kategori === 'terjaga') {
                $this->categoryService->registerGuarded($archive, $validated);
            }

            return $archive;
        });

        $this->activityLog->log('create', 'archives', $archive, 'Isi berkas '.$archive->nomor_arsip.' created');

        return back()->with('success', 'Isi berkas berhasil ditambahkan');
    }

    public function destroyItem(Request $request, ArchiveBerkas $berkas, Archive $archive)
    {
        $this->ensureVisible($request, $berkas);
        abort_unless($archive->berkas_id === $berkas->id, 404);
        $this->authorize('delete', $archive);

        foreach ($archive->files as $file) {
            Storage::disk($file->disk ?? config('filesystems.default'))->delete($file->file_path);
        }

        $archive->files()->delete();
        $archive->delete();

        $this->activityLog->log('delete', 'archives', $archive, 'Isi berkas '.$archive->nomor_arsip.' deleted');

        return back()->with('success', 'Isi berkas berhasil dihapus');
    }

    public function cetak(Request $request)
    {
        abort_unless($request->user()->can('archives.view'), 403);

        $berkas = $this->berkasQuery($request)->get();

        $unit = $request->get('unit');
        $tahun = $request->get('tahun');

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.daftar-berkas', [
            'berkas' => $berkas,
            'unitName' => $unit ? Unit::where('kode_unit', $unit)->value('nama_unit') : null,
            'tahun' => $tahun,
        ])->render());
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="daftar-berkas-'.date('Y-m-d').'.pdf"',
        ]);
    }

    /**
     * @return Builder<ArchiveBerkas>
     */
    private function berkasQuery(Request $request)
    {
        $query = ArchiveBerkas::withCount('items')
            ->with(['classification', 'unit', 'securityLevel', 'storageLocation', 'retentionSchedule'])
            ->visibleForUser()
            ->search($request->get('search'))
            ->orderBy('kode_unit')
            ->orderBy('kode_klasifikasi')
            ->orderBy('nomor_berkas');

        if ($unit = $request->get('unit')) {
            $query->where('kode_unit', $unit);
        }

        if ($tahun = $request->get('tahun')) {
            $query->where('tahun', $tahun);
        }

        return $query;
    }

    /**
     * @param  array<int, string>  $headers
     * @param  array<int, array<int, mixed>>  $rows
     */
    private function xlsxResponse(string $filename, array $headers, array $rows)
    {
        $path = tempnam(sys_get_temp_dir(), 'berkas-');
        $filename = $filename.'-'.now()->format('Y-m-d-His').'.xlsx';

        $writer = new Writer;
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues($headers, (new Style)->setFontBold()));

        foreach ($rows as $row) {
            $writer->addRow(Row::fromValues($row));
        }

        $writer->close();

        return response()->download($path, $filename)->deleteFileAfterSend(true);
    }

    public function cetakLabel(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.view'), 403);
        $this->ensureVisible($request, $berkas);

        $berkas->load(['classification', 'unit', 'storageLocation']);

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.label-berkas', ['berkas' => $berkas])->render());
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="label-berkas-'.$berkas->nomor_berkas.'.pdf"',
        ]);
    }

    public function exportBerkas(Request $request)
    {
        abort_unless($request->user()->can('archives.export'), 403);

        $berkas = $this->berkasQuery($request)->get();

        $this->activityLog->log('export_excel', 'archive_berkas', $request->user(), 'Daftar berkas diekspor');

        return $this->xlsxResponse('daftar-berkas', [
            'No', 'Kode Klasifikasi', 'Nomor Berkas', 'Nama Berkas', 'Kurun Waktu',
            'Akhir Retensi Aktif', 'Jumlah', 'Unit Pengolah', 'Lokasi Simpan', 'Klasifikasi Keamanan',
        ], $berkas->values()->map(fn (ArchiveBerkas $item, int $index) => [
            $index + 1,
            $item->kode_klasifikasi,
            $item->nomor_berkas,
            $item->nama_berkas,
            $item->tahun,
            $item->akhir_retensi_aktif,
            $item->jumlah_item,
            $item->unit?->nama_unit ?? $item->kode_unit,
            $item->storageLocation?->display_name ?? '-',
            $item->securityLevel?->nama_tingkat ?? '-',
        ])->all());
    }

    public function exportIsi(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.export'), 403);
        $this->ensureVisible($request, $berkas);

        $berkas->load(['items.securityLevel', 'items.classification']);

        $this->activityLog->log('export_excel', 'archive_berkas', $berkas, 'Daftar isi berkas diekspor');

        return $this->xlsxResponse('daftar-isi-berkas-'.$berkas->nomor_berkas, [
            'No', 'Kode Klasifikasi', 'Nomor Berkas', 'Nama Berkas', 'Nomor Item Arsip',
            'Uraian Informasi Arsip', 'Tahun', 'Jumlah', 'Klasifikasi Keamanan',
        ], $berkas->items->values()->map(fn (Archive $item, int $index) => [
            $index + 1,
            $item->kode_klasifikasi,
            $berkas->nomor_berkas,
            $berkas->nama_berkas,
            $item->nomor_item,
            $item->judul_arsip,
            $item->tahun,
            trim($item->jumlah_berkas.' '.$item->satuan),
            $item->securityLevel?->nama_tingkat ?? '-',
        ])->all());
    }

    public function cetakIsi(Request $request, ArchiveBerkas $berkas)
    {
        abort_unless($request->user()->can('archives.view'), 403);
        $this->ensureVisible($request, $berkas);

        $berkas->load(['classification', 'unit', 'securityLevel', 'items.securityLevel', 'items.classification']);

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.daftar-isi-berkas', ['berkas' => $berkas])->render());
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="daftar-isi-berkas-'.$berkas->nomor_berkas.'.pdf"',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(Request $request): array
    {
        $user = $request->user();

        return [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'securityLevels' => SecurityLevel::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'storageLocations' => StorageLocation::orderBy('ruang')->get(),
            'retentionSchedules' => RetentionSchedule::with('classification')->where('is_active', true)->get(),
            'userUnit' => $user->kode_unit,
            'canChangeUnit' => $user->can('archives.view_all'),
        ];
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
                'active' => 'Berkas inaktif harus disimpan di boks arsip inaktif.',
                'inactive' => 'Berkas aktif harus disimpan di boks arsip aktif.',
                default => 'Lokasi simpan tidak valid.',
            },
        ]);
    }

    private function ensureVisible(Request $request, ArchiveBerkas $berkas): void
    {
        $user = $request->user();

        if (! $user->can('archives.view_all') && $user->kode_unit !== $berkas->kode_unit) {
            abort(403);
        }

        if (! SecurityLevel::userCanAccessLevel($user, $berkas->securityLevel?->level)) {
            abort(403);
        }
    }

    /**
     * @param  array<int, UploadedFile>  $files
     */
    private function storeFiles(Archive $archive, array $files): void
    {
        foreach ($files as $uploadedFile) {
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
}
