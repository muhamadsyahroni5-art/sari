<?php

namespace App\Policies;

use App\Enums\TransferStatus;
use App\Models\ArchiveTransfer;
use App\Models\User;

class ArchiveTransferPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('archives.view');
    }

    public function view(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.view')
            && ($user->can('archives.view_all') || $user->kode_unit === $transfer->kode_unit);
    }

    public function create(User $user): bool
    {
        return $user->can('archives.create');
    }

    public function submit(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.create')
            && $user->id === $transfer->created_by
            && $transfer->status === TransferStatus::Draft;
    }

    public function verify(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.verify') && $transfer->status === TransferStatus::Submitted;
    }

    public function approve(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.approve') && $transfer->status === TransferStatus::Verified;
    }

    public function reject(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.reject')
            && in_array($transfer->status, [TransferStatus::Submitted, TransferStatus::Verified], true);
    }

    public function complete(User $user, ArchiveTransfer $transfer): bool
    {
        return $user->can('archives.change_status') && $transfer->status === TransferStatus::Approved;
    }
}
