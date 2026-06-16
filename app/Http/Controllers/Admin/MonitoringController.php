<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Inertia\Inertia;

class MonitoringController extends Controller
{
    public function activities()
    {
        $activities = ActivityLog::with('user')
            ->latest()
            ->paginate(50);

        return Inertia::render('admin/monitoring/activities', [
            'activities' => $activities,
        ]);
    }
}
