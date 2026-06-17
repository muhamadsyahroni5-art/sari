<?php

namespace App\Policies;

use App\Models\RetentionSchedule;
use App\Models\User;

class RetentionSchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('retentions.view');
    }

    public function view(User $user, RetentionSchedule $retention): bool
    {
        return $user->can('retentions.view');
    }

    public function create(User $user): bool
    {
        return $user->can('retentions.create');
    }

    public function update(User $user, RetentionSchedule $retention): bool
    {
        return $user->can('retentions.update');
    }

    public function delete(User $user, RetentionSchedule $retention): bool
    {
        return $user->can('retentions.delete');
    }
}
