<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUnitRequest;
use App\Http\Requests\UpdateUnitRequest;
use App\Models\Archive;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Inertia\Inertia;

class UnitController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', Unit::class);
        $query = Unit::with('parent');

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_unit', 'like', "%{$search}%")
                    ->orWhere('nama_unit', 'like', "%{$search}%");
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        $units = $query->orderBy('kode_unit')->paginate(20)->withQueryString();

        $totalUnits = Unit::count();
        $activeUnits = Unit::where('status', 'aktif')->count();
        $totalArchives = Archive::count();
        $totalArchivesInUnits = Archive::distinct('kode_unit')->count('kode_unit');

        return Inertia::render('admin/units/index', [
            'units' => $units,
            'stats' => [
                'total_units' => $totalUnits,
                'active_units' => $activeUnits,
                'total_archives' => $totalArchivesInUnits,
                'total_archives_all' => $totalArchives,
            ],
            'filters' => request()->only(['search', 'status']),
        ]);
    }

    public function show(Unit $unit)
    {
        $this->authorize('view', $unit);
        $unit->load(['parent', 'children']);

        $archiveCount = $unit->archives()->count();
        $positionCount = $unit->positions()->count();
        $incomingCount = $unit->incomingLetters()->count();
        $outgoingCount = $unit->outgoingLetters()->count();
        $childrenCount = $unit->children()->count();

        return Inertia::render('admin/units/show', [
            'unit' => $unit,
            'stats' => [
                'archive_count' => $archiveCount,
                'position_count' => $positionCount,
                'incoming_count' => $incomingCount,
                'outgoing_count' => $outgoingCount,
                'children_count' => $childrenCount,
            ],
        ]);
    }

    public function create()
    {
        $this->authorize('create', Unit::class);
        $parents = Unit::whereNull('parent_kode')->orderBy('nama_unit')->get();

        return Inertia::render('admin/units/create', [
            'parents' => $parents,
        ]);
    }

    public function store(StoreUnitRequest $request)
    {
        $this->authorize('create', Unit::class);
        $unit = Unit::create($request->validated());
        $this->activityLog->log('create', 'units', $unit, 'Unit '.$unit->nama_unit.' created');

        return redirect()->route('admin.units.index')
            ->with('success', 'Unit berhasil ditambahkan');
    }

    public function edit(Unit $unit)
    {
        $this->authorize('update', $unit);
        $parents = Unit::whereNull('parent_kode')
            ->where('kode_unit', '!=', $unit->kode_unit)
            ->orderBy('nama_unit')
            ->get();

        return Inertia::render('admin/units/edit', [
            'unit' => $unit,
            'parents' => $parents,
        ]);
    }

    public function update(UpdateUnitRequest $request, Unit $unit)
    {
        $this->authorize('update', $unit);
        $old = $unit->toArray();
        $unit->update($request->validated());
        $this->activityLog->log('update', 'units', $unit, 'Unit updated', $old, $unit->toArray());

        return redirect()->route('admin.units.index')
            ->with('success', 'Unit berhasil diperbarui');
    }

    public function destroy(Unit $unit)
    {
        $this->authorize('delete', $unit);
        if ($unit->children()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus unit yang memiliki sub-unit');
        }
        $this->activityLog->log('delete', 'units', $unit, 'Unit '.$unit->nama_unit.' deleted');
        $unit->delete();

        return redirect()->route('admin.units.index')
            ->with('success', 'Unit berhasil dihapus');
    }
}
