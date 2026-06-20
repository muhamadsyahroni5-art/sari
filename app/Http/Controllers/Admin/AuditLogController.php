<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AuditLogController extends Controller
{
    public function index()
    {
        $logs = ActivityLog::select(['id', 'user_id', 'action', 'module', 'description', 'subject_type', 'subject_id', 'ip_address', 'user_agent', 'created_at'])
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->paginate(50)->withQueryString();

        return Inertia::render('admin/audit-logs/index', [
            'logs' => $logs,
        ]);
    }

    public function export()
    {
        $logs = ActivityLog::with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        $headers = [
            'Waktu', 'User', 'Aksi', 'Modul', 'Deskripsi', 'IP Address', 'User Agent',
        ];

        $callback = function () use ($logs, $headers) {
            $file = fopen('php://output', 'w');

            fwrite($file, "\xEF\xBB\xBF");

            fputcsv($file, $headers, ';');

            foreach ($logs as $log) {
                fputcsv($file, [
                    $log->created_at->format('Y-m-d H:i:s'),
                    $log->user?->name ?? 'System',
                    $log->action,
                    $log->module,
                    $log->description,
                    $log->ip_address,
                    $log->user_agent,
                ], ';');
            }

            fclose($file);
        };

        return new StreamedResponse($callback, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="audit-logs-'.now()->format('Ymd-His').'.csv"',
        ]);
    }

    public function destroy(int $id): RedirectResponse
    {
        $log = ActivityLog::findOrFail($id);
        $log->delete();

        return redirect()->back()->with('success', 'Log berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'exists:activity_logs,id'],
        ]);

        $count = ActivityLog::whereIn('id', $request->ids)->delete();

        return redirect()->back()->with('success', $count.' log berhasil dihapus.');
    }

    public function destroyAll(): RedirectResponse
    {
        $count = ActivityLog::count();
        ActivityLog::truncate();

        return redirect()->back()->with('success', 'Semua '.$count.' log berhasil dihapus.');
    }
}
