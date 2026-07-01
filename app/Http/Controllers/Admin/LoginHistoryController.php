<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LoginHistoryController extends Controller
{
    public function index(Request $request)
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

        return redirect()->back()->with('success', 'Riwayat login berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'exists:activity_logs,id'],
        ]);

        $count = ActivityLog::whereIn('id', $request->ids)
            ->whereIn('action', ['login', 'logout'])
            ->delete();

        return redirect()->back()->with('success', $count.' riwayat login berhasil dihapus.');
    }

    public function destroyAll(): RedirectResponse
    {
        $count = ActivityLog::whereIn('action', ['login', 'logout'])->count();
        ActivityLog::whereIn('action', ['login', 'logout'])->delete();

        return redirect()->back()->with('success', 'Semua '.$count.' riwayat login berhasil dihapus.');
    }
}
