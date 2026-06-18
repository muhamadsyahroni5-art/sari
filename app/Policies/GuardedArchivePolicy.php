<?php

namespace App\Policies;

use App\Models\GuardedArchive;
use App\Models\User;

class GuardedArchivePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('guarded_archives.view');
    }

    public function view(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.view');
    }

    public function create(User $user): bool
    {
        return $user->can('guarded_archives.create');
    }

    public function update(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.update');
    }

    public function delete(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.delete');
    }

    public function filed(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.filed');
    }

    public function report(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.report');
    }

    public function submit(User $user, GuardedArchive $guarded): bool
    {
        return $user->can('guarded_archives.submit');
    }
}
