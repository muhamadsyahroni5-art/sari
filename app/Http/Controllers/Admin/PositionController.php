<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Position;
use App\Models\Unit;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PositionController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', Position::class);
        $query = Position::with('unit');

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_jabatan', 'like', "%{$search}%")
                    ->orWhere('nama_jabatan', 'like', "%{$search}%");
            });
        }

        if ($kode_unit = request('kode_unit')) {
            $query->where('kode_unit', $kode_unit);
        }

        $positions = $query->orderBy('kode_jabatan')->paginate(20)->withQueryString();

        $totalPositions = Position::count();
        $totalUnits = Unit::whereHas('positions')->count();
        $totalUsersInPositions = User::whereNotNull('position_id')->count();
        $totalPositionsDefaultLevel = Position::where('level', 'staff')->count();

        return Inertia::render('admin/positions/index', [
            'positions' => $positions,
            'stats' => [
                'total_positions' => $totalPositions,
                'total_units' => $totalUnits,
                'total_users' => $totalUsersInPositions,
                'default_level' => $totalPositionsDefaultLevel,
            ],
            'filters' => request()->only(['search', 'kode_unit']),
            'units' => Unit::where('status', 'aktif')->orderBy('nama_unit')->get(),
        ]);
    }

    public function show(Position $position)
    {
        $this->authorize('view', $position);
        $position->load('unit');

        $usersCount = $position->users()->count();
        $users = $position->users()->latest()->take(10)->get(['id', 'name', 'email']);

        return Inertia::render('admin/positions/show', [
            'position' => $position,
            'stats' => [
                'users_count' => $usersCount,
            ],
            'users' => $users,
        ]);
    }

    public function create()
    {
        $this->authorize('create', Position::class);

        return Inertia::render('admin/positions/create', [
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Position::class);
        $data = $request->validate([
            'kode_jabatan' => 'required|string|max:20|unique:positions,kode_jabatan',
            'nama_jabatan' => 'required|string|max:255',
            'kode_unit' => 'required|exists:units,kode_unit',
            'level' => 'nullable|string|max:50',
            'deskripsi' => 'nullable|string',
        ]);

        $position = Position::create($data);
        $this->activityLog->log('create', 'positions', $position);

        return redirect()->route('admin.positions.index')
            ->with('success', 'Jabatan berhasil ditambahkan');
    }

    public function edit(Position $position)
    {
        $this->authorize('update', $position);

        return Inertia::render('admin/positions/edit', [
            'position' => $position,
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function update(Request $request, Position $position)
    {
        $this->authorize('update', $position);
        $data = $request->validate([
            'nama_jabatan' => 'required|string|max:255',
            'kode_unit' => 'required|exists:units,kode_unit',
            'level' => 'nullable|string|max:50',
            'deskripsi' => 'nullable|string',
        ]);

        $old = $position->toArray();
        $position->update($data);
        $this->activityLog->log('update', 'positions', $position);

        return redirect()->route('admin.positions.index')
            ->with('success', 'Jabatan berhasil diperbarui');
    }

    public function destroy(Position $position)
    {
        $this->authorize('delete', $position);
        if ($position->users()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus jabatan yang memiliki pengguna');
        }

        $this->activityLog->log('delete', 'positions', $position);
        $position->delete();

        return redirect()->route('admin.positions.index')
            ->with('success', 'Jabatan berhasil dihapus');
    }
}
