<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReportSchedule;
use App\Models\ReportTemplate;
use App\Models\SavedReport;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ReportManageController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $userId = auth()->id();

        $totalReports = SavedReport::where('user_id', $userId)->count();
        $reportsThisMonth = SavedReport::where('user_id', $userId)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $totalDownloads = SavedReport::where('user_id', $userId)->sum('downloaded_count');
        $totalSchedules = ReportSchedule::where('user_id', $userId)->where('is_active', true)->count();
        $totalTemplates = ReportTemplate::where('user_id', $userId)->count();

        $recentReports = SavedReport::where('user_id', $userId)
            ->latest()
            ->take(10)
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'type' => $r->type,
                'format' => $r->format,
                'file_size' => $r->file_size,
                'created_at' => $r->created_at->format('Y-m-d H:i'),
                'downloaded_count' => $r->downloaded_count,
            ]);

        $reportTypes = [
            ['type' => 'archives', 'label' => 'Arsip', 'count' => SavedReport::where('user_id', $userId)->where('type', 'archives')->count()],
            ['type' => 'digitizations', 'label' => 'Alih Media', 'count' => SavedReport::where('user_id', $userId)->where('type', 'digitizations')->count()],
            ['type' => 'borrowings', 'label' => 'Peminjaman', 'count' => SavedReport::where('user_id', $userId)->where('type', 'borrowings')->count()],
            ['type' => 'disposals', 'label' => 'Penyusutan', 'count' => SavedReport::where('user_id', $userId)->where('type', 'disposals')->count()],
            ['type' => 'incoming-letters', 'label' => 'Surat Masuk', 'count' => SavedReport::where('user_id', $userId)->where('type', 'incoming-letters')->count()],
            ['type' => 'outgoing-letters', 'label' => 'Surat Keluar', 'count' => SavedReport::where('user_id', $userId)->where('type', 'outgoing-letters')->count()],
        ];

        return Inertia::render('admin/reports/index', [
            'stats' => [
                'total_reports' => $totalReports,
                'reports_this_month' => $reportsThisMonth,
                'total_downloads' => $totalDownloads,
                'active_schedules' => $totalSchedules,
                'total_templates' => $totalTemplates,
            ],
            'recent_reports' => $recentReports,
            'report_types' => $reportTypes,
        ]);
    }

    public function generate()
    {
        $templates = ReportTemplate::where('user_id', auth()->id())->get()->map(fn ($t) => [
            'id' => $t->id,
            'name' => $t->name,
            'report_type' => $t->report_type,
            'parameters' => $t->parameters,
        ]);

        return Inertia::render('admin/reports/generate', [
            'type' => request('type', 'archives'),
            'templates' => $templates,
        ]);
    }

    public function saved()
    {
        $reports = SavedReport::where('user_id', auth()->id())
            ->latest()
            ->paginate(15)->withQueryString()
            ->through(fn ($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'type' => $r->type,
                'format' => strtoupper($r->format),
                'file_size' => $r->file_size ? $this->formatBytes($r->file_size) : '-',
                'downloaded_count' => $r->downloaded_count,
                'created_at' => $r->created_at->format('d/m/Y H:i'),
            ]);

        return Inertia::render('admin/reports/saved', [
            'reports' => $reports,
        ]);
    }

    public function savedShow(SavedReport $savedReport)
    {
        if ($savedReport->user_id !== auth()->id()) {
            abort(403);
        }

        return Inertia::render('admin/reports/show', [
            'report' => $savedReport->load('user'),
        ]);
    }

    public function savedDestroy(SavedReport $savedReport)
    {
        if ($savedReport->user_id !== auth()->id()) {
            abort(403);
        }

        Storage::delete($savedReport->file_path);
        $savedReport->delete();

        $this->activityLog->log('delete_saved_report', 'reports', auth()->user(), 'Menghapus laporan tersimpan: '.$savedReport->title);

        return redirect()->back()->with('success', 'Laporan berhasil dihapus.');
    }

    public function download(SavedReport $savedReport)
    {
        if ($savedReport->user_id !== auth()->id()) {
            abort(403);
        }

        $savedReport->increment('downloaded_count');

        if (! Storage::exists($savedReport->file_path)) {
            return redirect()->back()->with('error', 'File laporan tidak ditemukan.');
        }

        return Storage::download($savedReport->file_path, $savedReport->filename);
    }

    public function schedules()
    {
        $schedules = ReportSchedule::where('user_id', auth()->id())
            ->latest()
            ->get()
            ->map(fn ($s) => [
                'id' => $s->id,
                'report_type' => $s->report_type,
                'format' => strtoupper($s->format),
                'frequency' => $s->frequency,
                'is_active' => $s->is_active,
                'next_run_at' => $s->next_run_at?->format('d/m/Y'),
                'last_run_at' => $s->last_run_at?->format('d/m/Y H:i'),
                'created_at' => $s->created_at->format('d/m/Y'),
            ]);

        return Inertia::render('admin/reports/schedules', [
            'schedules' => $schedules,
        ]);
    }

    public function schedulesStore(Request $request)
    {
        $validated = $request->validate([
            'report_type' => 'required|string|in:archives,digitizations,disposals,borrowings,incoming-letters,outgoing-letters',
            'format' => 'required|string|in:pdf,excel',
            'frequency' => 'required|string|in:daily,weekly,monthly',
            'parameters' => 'nullable|array',
        ]);

        $validated['user_id'] = auth()->id();
        $validated['next_run_at'] = $this->calculateNextRun($validated['frequency']);

        ReportSchedule::create($validated);

        $this->activityLog->log('create_schedule', 'reports', auth()->user(), 'Menambahkan jadwal laporan: '.$validated['report_type']);

        return redirect()->back()->with('success', 'Jadwal laporan berhasil ditambahkan.');
    }

    public function schedulesUpdate(Request $request, ReportSchedule $reportSchedule)
    {
        if ($reportSchedule->user_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'report_type' => 'required|string|in:archives,digitizations,disposals,borrowings,incoming-letters,outgoing-letters',
            'format' => 'required|string|in:pdf,excel',
            'frequency' => 'required|string|in:daily,weekly,monthly',
            'parameters' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        if (isset($validated['frequency']) && $validated['frequency'] !== $reportSchedule->frequency) {
            $validated['next_run_at'] = $this->calculateNextRun($validated['frequency']);
        }

        $reportSchedule->update($validated);

        $this->activityLog->log('update_schedule', 'reports', auth()->user(), 'Mengubah jadwal laporan: '.$reportSchedule->report_type);

        return redirect()->back()->with('success', 'Jadwal laporan berhasil diubah.');
    }

    public function schedulesToggle(ReportSchedule $reportSchedule)
    {
        if ($reportSchedule->user_id !== auth()->id()) {
            abort(403);
        }

        $reportSchedule->update(['is_active' => ! $reportSchedule->is_active]);

        return redirect()->back()->with('success', 'Status jadwal berhasil diubah.');
    }

    public function schedulesDestroy(ReportSchedule $reportSchedule)
    {
        if ($reportSchedule->user_id !== auth()->id()) {
            abort(403);
        }

        $reportSchedule->delete();

        $this->activityLog->log('delete_schedule', 'reports', auth()->user(), 'Menghapus jadwal laporan: '.$reportSchedule->report_type);

        return redirect()->back()->with('success', 'Jadwal laporan berhasil dihapus.');
    }

    public function templates()
    {
        $templates = ReportTemplate::where('user_id', auth()->id())
            ->latest()
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'report_type' => $t->report_type,
                'parameters' => $t->parameters,
                'created_at' => $t->created_at->format('d/m/Y'),
            ]);

        return Inertia::render('admin/reports/templates', [
            'templates' => $templates,
        ]);
    }

    public function templatesStore(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'report_type' => 'required|string|in:archives,digitizations,disposals,borrowings,incoming-letters,outgoing-letters',
            'parameters' => 'nullable|array',
        ]);

        $validated['user_id'] = auth()->id();

        ReportTemplate::create($validated);

        $this->activityLog->log('create_template', 'reports', auth()->user(), 'Menambahkan template laporan: '.$validated['name']);

        return redirect()->back()->with('success', 'Template laporan berhasil ditambahkan.');
    }

    public function templatesUpdate(Request $request, ReportTemplate $reportTemplate)
    {
        if ($reportTemplate->user_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'report_type' => 'required|string|in:archives,digitizations,disposals,borrowings,incoming-letters,outgoing-letters',
            'parameters' => 'nullable|array',
        ]);

        $reportTemplate->update($validated);

        $this->activityLog->log('update_template', 'reports', auth()->user(), 'Mengubah template laporan: '.$validated['name']);

        return redirect()->back()->with('success', 'Template laporan berhasil diubah.');
    }

    public function templatesDestroy(ReportTemplate $reportTemplate)
    {
        if ($reportTemplate->user_id !== auth()->id()) {
            abort(403);
        }

        $reportTemplate->delete();

        $this->activityLog->log('delete_template', 'reports', auth()->user(), 'Menghapus template laporan: '.$reportTemplate->name);

        return redirect()->back()->with('success', 'Template laporan berhasil dihapus.');
    }

    private function calculateNextRun(string $frequency): string
    {
        return match ($frequency) {
            'daily' => now()->addDay()->toDateString().' 08:00:00',
            'weekly' => now()->addWeek()->startOfWeek()->toDateString().' 08:00:00',
            'monthly' => now()->addMonth()->startOfMonth()->toDateString().' 08:00:00',
            default => now()->addDay()->toDateString().' 08:00:00',
        };
    }

    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }

        return round($bytes, 1).' '.$units[$i];
    }
}
