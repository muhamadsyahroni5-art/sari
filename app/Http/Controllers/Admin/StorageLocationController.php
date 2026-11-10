<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StorageLocationController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', StorageLocation::class);
        $query = StorageLocation::query();

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('ruang', 'like', "%{$search}%")
                    ->orWhere('rak', 'like', "%{$search}%")
                    ->orWhere('box', 'like', "%{$search}%")
                    ->orWhere('map', 'like', "%{$search}%")
                    ->orWhere('keterangan', 'like', "%{$search}%");
            });
        }

        $locations = $query->orderBy('ruang')
            ->orderBy('rak')
            ->paginate(20)->withQueryString();

        $totalLocations = StorageLocation::count();
        $totalArchives = Archive::count();

        return Inertia::render('admin/storage-locations/index', [
            'locations' => $locations,
            'stats' => [
                'total_locations' => $totalLocations,
                'total_archives' => $totalArchives,
            ],
            'filters' => request()->only(['search']),
        ]);
    }

    public function show(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->load(['unit', 'classification']);
        $archiveCount = $storageLocation->archives()->visibleForUser()->count();
        $archives = $storageLocation->archives()->visibleForUser()->latest()->take(10)->get();

        return Inertia::render('admin/storage-locations/show', [
            'location' => $storageLocation,
            'stats' => [
                'archive_count' => $archiveCount,
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', StorageLocation::class);

        return Inertia::render('admin/storage-locations/create', [
            'units' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'classifications' => ArchiveClassification::where('is_active', true)->orderBy('kode_klasifikasi')->get(['id', 'kode_klasifikasi', 'nama_klasifikasi']),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', StorageLocation::class);
        $location = StorageLocation::create($request->validate($this->rules()));

        $this->activityLog->log('create', 'storage_locations', $location, 'Lokasi penyimpanan '.$location->display_name.' created');

        return redirect()->route('admin.storage-locations.show', $location)
            ->with('success', 'Pemberkasan & lokasi penyimpanan berhasil disimpan');
    }

    public function edit(StorageLocation $storageLocation)
    {
        $this->authorize('update', $storageLocation);

        return Inertia::render('admin/storage-locations/edit', [
            'location' => $storageLocation,
            'units' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(['kode_unit', 'nama_unit']),
            'classifications' => ArchiveClassification::where('is_active', true)->orderBy('kode_klasifikasi')->get(['id', 'kode_klasifikasi', 'nama_klasifikasi']),
        ]);
    }

    public function update(Request $request, StorageLocation $storageLocation)
    {
        $this->authorize('update', $storageLocation);
        $old = $storageLocation->toArray();
        $storageLocation->update($request->validate($this->rules()));

        $this->activityLog->log('update', 'storage_locations', $storageLocation, 'Lokasi penyimpanan updated', $old, $storageLocation->toArray());

        return redirect()->route('admin.storage-locations.show', $storageLocation)
            ->with('success', 'Pemberkasan & lokasi penyimpanan berhasil diperbarui');
    }

    public function label(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->loadMissing(['unit', 'classification']);

        return Inertia::render('admin/storage-locations/label', [
            'location' => $storageLocation,
        ]);
    }

    public function downloadLabel(StorageLocation $storageLocation)
    {
        $this->authorize('view', $storageLocation);
        $storageLocation->loadMissing(['unit', 'classification']);

        $html = view('exports.storage-location-label', ['location' => $storageLocation])->render();

        $options = new Options;
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isRemoteEnabled', false);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper([0, 0, 425.2, 283.5], 'landscape');
        $dompdf->render();

        $filename = 'label-boks-'.preg_replace('/[^A-Za-z0-9_-]/', '-', $storageLocation->nomor_berkas ?: (string) $storageLocation->id).'.pdf';
        $output = $dompdf->output();

        return response($output, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    /**
     * @return array<string, array<int, string>>
     */
    private function rules(): array
    {
        return [
            'kode_unit' => 'nullable|string|exists:units,kode_unit',
            'tahun' => 'nullable|integer|min:1900|max:'.(date('Y') + 1),
            'indeks' => 'nullable|string|max:255',
            'kode_klasifikasi' => 'nullable|string|exists:archive_classifications,kode_klasifikasi',
            'nomor_berkas' => 'nullable|string|max:100',
            'ruang' => 'required|string|max:100',
            'rak' => 'nullable|string|max:100',
            'box' => 'nullable|string|max:100',
            'map' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string',
        ];
    }

    public function destroy(StorageLocation $storageLocation)
    {
        $this->authorize('delete', $storageLocation);
        if ($storageLocation->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus lokasi yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'storage_locations', $storageLocation, 'Lokasi penyimpanan '.$storageLocation->display_name.' deleted');
        $storageLocation->delete();

        return redirect()->route('admin.storage-locations.index')
            ->with('success', 'Lokasi penyimpanan berhasil dihapus');
    }
}
