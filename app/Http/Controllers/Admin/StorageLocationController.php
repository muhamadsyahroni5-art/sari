<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\StorageLocation;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StorageLocationController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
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
            ->paginate(20);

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
        $archiveCount = $storageLocation->archives()->count();
        $archives = $storageLocation->archives()->latest()->take(10)->get();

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
        return Inertia::render('admin/storage-locations/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'ruang' => 'required|string|max:100',
            'rak' => 'nullable|string|max:100',
            'box' => 'nullable|string|max:100',
            'map' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string',
        ]);

        $location = StorageLocation::create($validated);

        $this->activityLog->log('create', 'storage_locations', $location, 'Lokasi penyimpanan '.$location->display_name.' created');

        return redirect()->route('admin.storage-locations.index')
            ->with('success', 'Lokasi penyimpanan berhasil ditambahkan');
    }

    public function edit(StorageLocation $storageLocation)
    {
        return Inertia::render('admin/storage-locations/edit', [
            'location' => $storageLocation,
        ]);
    }

    public function update(Request $request, StorageLocation $storageLocation)
    {
        $validated = $request->validate([
            'ruang' => 'required|string|max:100',
            'rak' => 'nullable|string|max:100',
            'box' => 'nullable|string|max:100',
            'map' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string',
        ]);

        $old = $storageLocation->toArray();
        $storageLocation->update($validated);

        $this->activityLog->log('update', 'storage_locations', $storageLocation, 'Lokasi penyimpanan updated', $old, $storageLocation->toArray());

        return redirect()->route('admin.storage-locations.index')
            ->with('success', 'Lokasi penyimpanan berhasil diperbarui');
    }

    public function destroy(StorageLocation $storageLocation)
    {
        if ($storageLocation->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus lokasi yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'storage_locations', $storageLocation, 'Lokasi penyimpanan '.$storageLocation->display_name.' deleted');
        $storageLocation->delete();

        return redirect()->route('admin.storage-locations.index')
            ->with('success', 'Lokasi penyimpanan berhasil dihapus');
    }
}
