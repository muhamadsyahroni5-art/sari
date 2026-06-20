<?php

namespace App\Http\Controllers\Admin;

use App\Enums\RetentionFinalAction;
use App\Http\Controllers\Controller;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RetentionScheduleController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', RetentionSchedule::class);
        $query = RetentionSchedule::with('classification');

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('jenis_arsip', 'like', "%{$search}%")
                    ->orWhereHas('classification', fn ($cq) => $cq
                        ->where('nama_klasifikasi', 'like', "%{$search}%")
                        ->orWhere('kode_klasifikasi', 'like', "%{$search}%")
                    );
            });
        }

        if (request()->has('is_active') && request('is_active') !== '') {
            $query->where('is_active', request('is_active'));
        }

        $retentions = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $totalRetentions = RetentionSchedule::count();
        $activeRetentions = RetentionSchedule::where('is_active', true)->count();
        $inactiveRetentions = RetentionSchedule::where('is_active', false)->count();
        $totalClassifications = ArchiveClassification::count();

        return Inertia::render('admin/retentions/index', [
            'retentions' => $retentions,
            'stats' => [
                'total_retentions' => $totalRetentions,
                'active_retentions' => $activeRetentions,
                'inactive_retentions' => $inactiveRetentions,
                'total_classifications' => $totalClassifications,
            ],
            'filters' => request()->only(['search', 'is_active']),
        ]);
    }

    public function show(RetentionSchedule $retention)
    {
        $this->authorize('view', $retention);
        $retention->load('classification');
        $archiveCount = $retention->archives()->count();
        $archives = $retention->archives()->with('unit')->latest()->take(10)->get();

        return Inertia::render('admin/retentions/show', [
            'retention' => $retention,
            'stats' => [
                'archive_count' => $archiveCount,
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', RetentionSchedule::class);

        return Inertia::render('admin/retentions/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', RetentionSchedule::class);
        $validValues = implode(',', array_map(fn ($case) => $case->value, RetentionFinalAction::cases()));

        $data = $request->validate([
            'classification_id' => 'required|exists:archive_classifications,id',
            'jenis_arsip' => 'required|string|max:100',
            'retensi_aktif_tahun' => 'required|integer|min:0',
            'retensi_inaktif_tahun' => 'required|integer|min:0',
            'nasib_akhir' => 'required|string|in:'.$validValues,
            'dasar_pertimbangan' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($data['retensi_aktif_tahun'] + $data['retensi_inaktif_tahun'] === 0) {
            return back()->withErrors(['retensi_aktif_tahun' => 'Total masa retensi (aktif + inaktif) minimal 1 tahun'])->withInput();
        }

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $classification = ArchiveClassification::findOrFail($data['classification_id']);
        $data['kode_klasifikasi'] = $classification->kode_klasifikasi;

        $retention = RetentionSchedule::create($data);
        $this->activityLog->log('create', 'retentions', $retention);

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil ditambahkan');
    }

    public function edit(RetentionSchedule $retention)
    {
        $this->authorize('update', $retention);
        $retention->load('classification');

        return Inertia::render('admin/retentions/edit', [
            'retention' => $retention,
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
        ]);
    }

    public function update(Request $request, RetentionSchedule $retention)
    {
        $this->authorize('update', $retention);
        $validValues = implode(',', array_map(fn ($case) => $case->value, RetentionFinalAction::cases()));

        $data = $request->validate([
            'classification_id' => 'required|exists:archive_classifications,id',
            'jenis_arsip' => 'required|string|max:100',
            'retensi_aktif_tahun' => 'required|integer|min:0',
            'retensi_inaktif_tahun' => 'required|integer|min:0',
            'nasib_akhir' => 'required|string|in:'.$validValues,
            'dasar_pertimbangan' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($data['retensi_aktif_tahun'] + $data['retensi_inaktif_tahun'] === 0) {
            return back()->withErrors(['retensi_aktif_tahun' => 'Total masa retensi (aktif + inaktif) minimal 1 tahun'])->withInput();
        }

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $classification = ArchiveClassification::findOrFail($data['classification_id']);
        $data['kode_klasifikasi'] = $classification->kode_klasifikasi;

        $retention->update($data);
        $this->activityLog->log('update', 'retentions', $retention);

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil diperbarui');
    }

    public function destroy(RetentionSchedule $retention)
    {
        $this->authorize('delete', $retention);
        if ($retention->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus JRA yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'retentions', $retention);
        $retention->delete();

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil dihapus');
    }
}
