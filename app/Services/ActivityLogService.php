<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\LoginHistory;

class ActivityLogService
{
    public function log(
        string $action,
        string $module,
        $subject,
        ?string $description = null,
        ?array $oldValues = null,
        ?array $newValues = null,
    ): ActivityLog {
        return ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'module' => $module,
            'subject_type' => get_class($subject),
            'subject_id' => $subject->id,
            'description' => $description,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }

    public function logLogin(int $userId, string $status, ?string $catatan = null): void
    {
        LoginHistory::create([
            'user_id' => $userId,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'status' => $status,
            'catatan' => $catatan,
            'login_at' => now(),
        ]);
    }
}
