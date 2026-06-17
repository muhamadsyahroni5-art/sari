<?php

namespace App\Policies;

use App\Models\ArchiveTag;
use App\Models\User;

class ArchiveTagPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('tags.view');
    }

    public function view(User $user, ArchiveTag $archiveTag): bool
    {
        return $user->can('tags.view');
    }

    public function create(User $user): bool
    {
        return $user->can('tags.create');
    }

    public function update(User $user, ArchiveTag $archiveTag): bool
    {
        return $user->can('tags.update');
    }

    public function delete(User $user, ArchiveTag $archiveTag): bool
    {
        return $user->can('tags.delete');
    }
}
