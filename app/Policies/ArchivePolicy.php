<?php

namespace App\Policies;

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\SecurityLevel;
use App\Models\User;

class ArchivePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('archives.view');
    }

    public function view(User $user, Archive $archive): bool
    {
        if (! $user->can('archives.view')) {
            return false;
        }

        if (! SecurityLevel::userCanAccessLevel($user, $archive->securityLevel?->level)) {
            return false;
        }

        if ($user->can('archives.view_secret') || $user->can('archives.view_all')) {
            return true;
        }

        return $user->kode_unit === $archive->kode_unit;
    }

    public function create(User $user): bool
    {
        return $user->can('archives.create');
    }

    public function update(User $user, Archive $archive): bool
    {
        return $user->can('archives.update') && $archive->status === ArchiveStatus::Draft;
    }

    public function delete(User $user, Archive $archive): bool
    {
        return $user->can('archives.delete') && $archive->status === ArchiveStatus::Draft;
    }

    public function approve(User $user, Archive $archive): bool
    {
        if (! $user->can('archives.approve')) {
            return false;
        }

        return $user->can('archives.view_all') || $user->kode_unit === $archive->kode_unit;
    }

    public function verify(User $user, Archive $archive): bool
    {
        if (! $user->can('archives.verify')) {
            return false;
        }

        return $user->hasRole('super_admin') || $user->kode_unit === $archive->kode_unit;
    }

    public function download(User $user, Archive $archive): bool
    {
        return $user->can('archives.download') && $this->view($user, $archive);
    }

    public function viewSecret(User $user): bool
    {
        return $user->can('archives.view_secret');
    }

    public function viewTopSecret(User $user): bool
    {
        return $user->can('archives.view_top_secret');
    }

    public function restore(User $user, Archive $archive): bool
    {
        return $user->can('archives.restore');
    }

    public function changeStatus(User $user, Archive $archive): bool
    {
        return $user->can('archives.change_status');
    }
}
