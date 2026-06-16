<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClassificationController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $query = ArchiveClassification::query();

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_klasifikasi', 'like', "%{$search}%")
                    ->orWhere('nama_klasifikasi', 'like', "%{$search}%");
            });
        }

        if (request()->has('is_active') && request('is_active') !== '') {
            $query->where('is_active', request('is_active'));
        }

        $classifications = $query->orderBy('kode_klasifikasi')->paginate(20);

        $totalClassifications = ArchiveClassification::count();
        $activeClassifications = ArchiveClassification::where('is_active', true)->count();
        $inactiveClassifications = ArchiveClassification::where('is_active', false)->count();
        $totalArchives = Archive::count();
        $totalRetentions = RetentionSchedule::count();

        return Inertia::render('admin/classifications/index', [
            'classifications' => $classifications,
            'stats' => [
                'total_classifications' => $totalClassifications,
                'active_classifications' => $activeClassifications,
                'inactive_classifications' => $inactiveClassifications,
                'total_archives' => $totalArchives,
                'total_retentions' => $totalRetentions,
            ],
            'filters' => request()->only(['search', 'is_active']),
        ]);
    }

    public function show(ArchiveClassification $classification)
    {
        $archiveCount = $classification->archives()->count();
        $retentionCount = $classification->retentionSchedules()->count();
        $retentions = $classification->retentionSchedules()
            ->latest()
            ->take(10)
            ->get();

        return Inertia::render('admin/classifications/show', [
            'classification' => $classification,
            'stats' => [
                'archive_count' => $archiveCount,
                'retention_count' => $retentionCount,
            ],
            'retentions' => $retentions,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/classifications/create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kode_klasifikasi' => 'required|string|max:255|unique:archive_classifications,kode_klasifikasi',
            'nama_klasifikasi' => 'required|string|max:255',
            'uraian' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $classification = ArchiveClassification::create($data);
        $this->activityLog->log('create', 'classifications', $classification);

        return redirect()->route('admin.classifications.index')
            ->with('success', 'Klasifikasi berhasil ditambahkan');
    }

    public function edit(ArchiveClassification $classification)
    {
        return Inertia::render('admin/classifications/edit', [
            'classification' => $classification,
        ]);
    }

    public function update(Request $request, ArchiveClassification $classification)
    {
        $data = $request->validate([
            'kode_klasifikasi' => 'required|string|max:255|unique:archive_classifications,kode_klasifikasi,'.$classification->kode_klasifikasi.',kode_klasifikasi',
            'nama_klasifikasi' => 'required|string|max:255',
            'uraian' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if (! isset($data['is_active'])) {
            $data['is_active'] = false;
        }

        $classification->update($data);
        $this->activityLog->log('update', 'classifications', $classification);

        return redirect()->route('admin.classifications.index')
            ->with('success', 'Klasifikasi berhasil diperbarui');
    }

    public function destroy(ArchiveClassification $classification)
    {
        if ($classification->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus klasifikasi yang masih digunakan');
        }
        $classification->delete();
        $this->activityLog->log('delete', 'classifications', $classification);

        return redirect()->route('admin.classifications.index')
            ->with('success', 'Klasifikasi berhasil dihapus');
    }
}
