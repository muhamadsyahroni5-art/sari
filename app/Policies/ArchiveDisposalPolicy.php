<?php

namespace App\Policies;

use App\Models\ArchiveDisposal;
use App\Models\User;

class ArchiveDisposalPolicy
{
    public function view(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.view');
    }

    public function create(User $user): bool
    {
        return $user->can('disposals.create');
    }

    public function approve(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.approve');
    }

    public function destroy(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.destroy');
    }

    public function transfer(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.transfer');
    }
}
