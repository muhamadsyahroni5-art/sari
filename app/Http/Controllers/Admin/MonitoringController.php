<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MonitoringController extends Controller
{
    public function activities(Request $request)
    {
        $query = ActivityLog::select(['id', 'user_id', 'action', 'module', 'description', 'subject_type', 'subject_id', 'ip_address', 'user_agent', 'created_at'])
            ->with('user');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('module', 'like', "%{$search}%")
                    ->orWhere('action', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($module = $request->input('module')) {
            $query->where('module', $module);
        }

        if ($action = $request->input('action')) {
            $query->where('action', $action);
        }

        if ($from = $request->input('date_from')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->input('date_to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $activities = $query->orderBy('created_at', 'desc')
            ->paginate(50)
            ->withQueryString();

        $modules = ActivityLog::select('module')
            ->distinct()
            ->orderBy('module')
            ->pluck('module');

        $actions = ActivityLog::select('action')
            ->distinct()
            ->orderBy('action')
            ->pluck('action');

        return Inertia::render('admin/monitoring/activities', [
            'activities' => $activities,
            'modules' => $modules,
            'actions' => $actions,
            'filters' => $request->only(['search', 'module', 'action', 'date_from', 'date_to']),
        ]);
    }

    public function loginHistory(Request $request)
    {
        $query = ActivityLog::select(['id', 'user_id', 'action', 'module', 'description', 'ip_address', 'user_agent', 'created_at'])
            ->with('user')
            ->whereIn('action', ['login', 'logout']);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($action = $request->input('action')) {
            $query->where('action', $action);
        }

        if ($from = $request->input('date_from')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->input('date_to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $loginHistory = $query->orderBy('created_at', 'desc')
            ->paginate(50)
            ->withQueryString();

        return Inertia::render('admin/monitoring/login-history', [
            'loginHistory' => $loginHistory,
            'filters' => $request->only(['search', 'action', 'date_from', 'date_to']),
        ]);
    }

    public function destroy(int $id): RedirectResponse
    {
        $log = ActivityLog::findOrFail($id);
        $log->delete();

        return redirect()->back()->with('success', 'Log aktivitas berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'exists:activity_logs,id'],
        ]);

        $count = ActivityLog::whereIn('id', $request->ids)->delete();

        return redirect()->back()->with('success', $count.' log aktivitas berhasil dihapus.');
    }

    public function destroyAll(): RedirectResponse
    {
        $count = ActivityLog::count();
        ActivityLog::truncate();

        return redirect()->back()->with('success', 'Semua '.$count.' log aktivitas berhasil dihapus.');
    }
}
