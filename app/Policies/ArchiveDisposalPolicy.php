<?php

namespace App\Policies;

use App\Enums\DisposalStatus;
use App\Models\ArchiveDisposal;
use App\Models\User;

class ArchiveDisposalPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('disposals.view');
    }

    public function view(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.view');
    }

    public function create(User $user): bool
    {
        return $user->can('disposals.create');
    }

    public function submit(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.submit') && $user->id === $disposal->created_by && $disposal->status === DisposalStatus::Identified;
    }

    public function review(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.review') && $disposal->status === DisposalStatus::Proposed;
    }

    public function approve(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.approve') && $disposal->status === DisposalStatus::Reviewed;
    }

    public function reject(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.reject') && in_array($disposal->status, [DisposalStatus::Proposed, DisposalStatus::Reviewed]);
    }

    public function destroy(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.destroy') && $disposal->status === DisposalStatus::Approved && $disposal->jenis === 'musnah';
    }

    public function transfer(User $user, ArchiveDisposal $disposal): bool
    {
        return $user->can('disposals.transfer') && $disposal->status === DisposalStatus::Approved && $disposal->jenis === 'serah';
    }
}
