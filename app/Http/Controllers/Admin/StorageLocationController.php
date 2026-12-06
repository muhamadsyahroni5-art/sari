<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\StorageLocation;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class StorageLocationController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', StorageLocation::class);
        $query = StorageLocation::query()->withCount(['archives', 'berkas']);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_boks', 'like', "%{$search}%")
                    ->orWhere('ruang', 'like', "%{$search}%")
                    ->orWhere('rak', 'like', "%{$search}%")
                    ->orWhere('box', 'like', "%{$search}%")
                    ->orWhere('keterangan', 'like', "%{$search}%");
            });
        }

        $locations = $query->orderBy('ruang')
            ->orderBy('rak')
            ->orderBy('box')
            ->paginate(20)->withQueryString();

        return Inertia::render('admin/storage-locations/index', [
            'locations' => $locations,
            'stats' => [
                'total_locations' => StorageLocation::count(),
                'total_archives' => Archive::visibleForUser()->count(),
            ],
            'filters' => request()->only(['search']),
        ]);
    }

    public function show(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->load(['berkas' => fn ($query) => $query
            ->with(['classification:id,kode_klasifikasi,nama_klasifikasi', 'unit:kode_unit,nama_unit'])
            ->orderBy('nomor_berkas')]);

        $archiveCount = $storageLocation->archives()->withTrashed()->visibleForUser()->count();
        $archives = $storageLocation->archives()->visibleForUser()->latest()->take(10)->get();

        return Inertia::render('admin/storage-locations/show', [
            'location' => $storageLocation,
            'stats' => [
                'archive_count' => $archiveCount,
                'berkas_count' => $storageLocation->berkas->count(),
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', StorageLocation::class);

        return Inertia::render('admin/storage-locations/create');
    }

    public function store(Request $request)
    {
        $this->authorize('create', StorageLocation::class);
        $validated = $request->validate($this->rules());
        $this->ensureUniqueBox($validated);
        $validated['jenis_lokasi'] ??= 'active';

        $location = StorageLocation::create($validated);

        $this->activityLog->log('create', 'storage_locations', $location, 'Boks '.$location->kode_boks.' created');

        return redirect()->route('admin.storage-locations.show', $location)
            ->with('success', 'Boks penyimpanan berhasil disimpan');
    }

    public function edit(StorageLocation $storageLocation)
    {
        $this->authorize('update', $storageLocation);

        return Inertia::render('admin/storage-locations/edit', [
            'location' => $storageLocation,
        ]);
    }

    public function update(Request $request, StorageLocation $storageLocation)
    {
        $this->authorize('update', $storageLocation);
        $validated = $request->validate($this->rules($storageLocation));
        $this->ensureUniqueBox($validated, $storageLocation);
        $this->ensureJenisLokasiMatchesBerkas($storageLocation, $validated['jenis_lokasi'] ?? $storageLocation->jenis_lokasi);

        $old = $storageLocation->toArray();
        $storageLocation->update($validated);

        $this->activityLog->log('update', 'storage_locations', $storageLocation, 'Boks '.$storageLocation->kode_boks.' updated', $old, $storageLocation->toArray());

        return redirect()->route('admin.storage-locations.show', $storageLocation)
            ->with('success', 'Boks penyimpanan berhasil diperbarui');
    }

    public function label(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->load(['berkas' => fn ($query) => $query
            ->with(['classification:id,kode_klasifikasi,nama_klasifikasi', 'unit:kode_unit,nama_unit'])
            ->orderBy('nomor_berkas')]);

        return Inertia::render('admin/storage-locations/label', [
            'location' => $storageLocation,
        ]);
    }

    public function downloadLabel(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->load(['berkas' => fn ($query) => $query
            ->with(['classification:id,kode_klasifikasi,nama_klasifikasi', 'unit:kode_unit,nama_unit'])
            ->orderBy('nomor_berkas')]);

        $html = view('exports.storage-location-label', ['location' => $storageLocation])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isRemoteEnabled', false);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper([0, 0, 425.2, 283.5], 'landscape');
        $dompdf->render();

        $filename = 'label-boks-'.preg_replace('/[^A-Za-z0-9_-]/', '-', $storageLocation->kode_boks ?: (string) $storageLocation->id).'.pdf';
        $output = $dompdf->output();

        return response($output, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function ensureUniqueBox(array $data, ?StorageLocation $ignore = null): void
    {
        $exists = StorageLocation::query()
            ->where('ruang', $data['ruang'])
            ->where('rak', $data['rak'])
            ->where('box', $data['box'])
            ->when($ignore, fn ($query) => $query->whereKeyNot($ignore->id))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'box' => 'Kombinasi ruang, rak, dan boks sudah terdaftar.',
            ]);
        }
    }

    private function ensureJenisLokasiMatchesBerkas(StorageLocation $location, string $jenis): void
    {
        if ($jenis === $location->jenis_lokasi) {
            return;
        }

        $berkasStatus = $jenis === 'inactive' ? 'active' : 'inactive';

        if (! $location->berkas()->where('status', $berkasStatus)->exists()) {
            return;
        }

        throw ValidationException::withMessages([
            'jenis_lokasi' => $berkasStatus === 'active'
                ? 'Boks masih berisi berkas aktif. Pindahkan berkas aktif terlebih dahulu.'
                : 'Boks masih berisi berkas inaktif. Pindahkan berkas inaktif terlebih dahulu.',
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    private function rules(?StorageLocation $storageLocation = null): array
    {
        return [
            'kode_boks' => [
                'required',
                'string',
                'max:50',
                'regex:/^[A-Za-z0-9._\/-]+$/',
                Rule::unique('storage_locations', 'kode_boks')->ignore($storageLocation?->id),
            ],
            'ruang' => ['required', 'string', 'max:100'],
            'rak' => ['required', 'string', 'max:100'],
            'box' => ['required', 'string', 'max:100'],
            'jenis_lokasi' => ['nullable', 'in:active,inactive'],
            'keterangan' => ['nullable', 'string'],
        ];
    }

    public function destroy(StorageLocation $storageLocation)
    {
        $this->authorize('delete', $storageLocation);

        if ($storageLocation->archives()->withTrashed()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus boks yang masih digunakan oleh arsip, termasuk arsip yang sudah dihapus.');
        }

        if ($storageLocation->berkas()->withTrashed()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus boks yang masih digunakan oleh berkas.');
        }

        if ($storageLocation->transfers()->withTrashed()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus boks yang masih menjadi tujuan pemindahan arsip.');
        }

        $this->activityLog->log('delete', 'storage_locations', $storageLocation, 'Boks '.$storageLocation->kode_boks.' deleted');
        $storageLocation->delete();

        return redirect()->route('admin.storage-locations.index')
            ->with('success', 'Boks penyimpanan berhasil dihapus');
    }
}
