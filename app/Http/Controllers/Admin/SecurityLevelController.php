<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\SecurityLevel;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SecurityLevelController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', SecurityLevel::class);
        $query = SecurityLevel::query();

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_keamanan', 'like', "%{$search}%")
                    ->orWhere('nama_tingkat', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        if (request()->has('is_active') && request('is_active') !== '') {
            $query->where('is_active', request('is_active'));
        }

        $securityLevels = $query->orderBy('level')->paginate(20)->withQueryString();

        $totalLevels = SecurityLevel::count();
        $activeLevels = SecurityLevel::where('is_active', true)->count();
        $inactiveLevels = SecurityLevel::where('is_active', false)->count();
        $totalArchives = Archive::count();

        return Inertia::render('admin/security-levels/index', [
            'securityLevels' => $securityLevels,
            'stats' => [
                'total_levels' => $totalLevels,
                'active_levels' => $activeLevels,
                'inactive_levels' => $inactiveLevels,
                'total_archives' => $totalArchives,
            ],
            'filters' => request()->only(['search', 'is_active']),
        ]);
    }

    public function show(SecurityLevel $securityLevel)
    {
        $this->authorize('view', $securityLevel);
        $archiveCount = $securityLevel->archives()->visibleForUser()->count();
        $archives = $securityLevel->archives()->visibleForUser()->latest()->take(10)->get();

        return Inertia::render('admin/security-levels/show', [
            'securityLevel' => $securityLevel,
            'stats' => [
                'archive_count' => $archiveCount,
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', SecurityLevel::class);

        return Inertia::render('admin/security-levels/create');
    }

    public function store(Request $request)
    {
        $this->authorize('create', SecurityLevel::class);
        $data = $request->validate([
            'kode_keamanan' => 'required|string|max:20|unique:security_levels,kode_keamanan',
            'nama_tingkat' => 'required|string|max:255',
            'level' => 'required|integer|min:1|max:4',
            'deskripsi' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $securityLevel = SecurityLevel::create($data);
        $this->activityLog->log('create', 'security_levels', $securityLevel);

        return redirect()->route('admin.security-levels.index')
            ->with('success', 'SKKA berhasil ditambahkan');
    }

    public function edit(SecurityLevel $securityLevel)
    {
        $this->authorize('update', $securityLevel);

        return Inertia::render('admin/security-levels/edit', [
            'securityLevel' => $securityLevel,
        ]);
    }

    public function update(Request $request, SecurityLevel $securityLevel)
    {
        $this->authorize('update', $securityLevel);
        $data = $request->validate([
            'nama_tingkat' => 'required|string|max:255',
            'level' => 'required|integer|min:1|max:4',
            'deskripsi' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $securityLevel->update($data);
        $this->activityLog->log('update', 'security_levels', $securityLevel);

        return redirect()->route('admin.security-levels.index')
            ->with('success', 'SKKA berhasil diperbarui');
    }

    public function destroy(SecurityLevel $securityLevel)
    {
        $this->authorize('delete', $securityLevel);
        if ($securityLevel->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus SKKA yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'security_levels', $securityLevel);
        $securityLevel->delete();

        return redirect()->route('admin.security-levels.index')
            ->with('success', 'SKKA berhasil dihapus');
    }
}
