<?php

namespace App\Policies;

use App\Enums\BorrowStatus;
use App\Models\ArchiveBorrow;
use App\Models\User;

class ArchiveBorrowPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('borrows.view');
    }

    public function view(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.view')
            && ($user->id === $borrow->peminjam_id || $user->can('borrows.approve'));
    }

    public function request(User $user): bool
    {
        return $user->can('borrows.request');
    }

    public function create(User $user): bool
    {
        return $user->can('borrows.request');
    }

    public function update(User $user, ArchiveBorrow $borrow): bool
    {
        if ($user->can('borrows.approve')) {
            return true;
        }

        return $user->id === $borrow->peminjam_id
            && in_array($borrow->status, [BorrowStatus::Requested, BorrowStatus::NeedsRevision]);
    }

    public function revise(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->id === $borrow->peminjam_id
            && $borrow->status === BorrowStatus::NeedsRevision;
    }

    public function acceptRejection(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->id === $borrow->peminjam_id
            && $borrow->status === BorrowStatus::NeedsRevision;
    }

    public function delete(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.delete')
            || ($user->id === $borrow->peminjam_id && $borrow->status === BorrowStatus::Requested);
    }

    public function approve(User $user, ArchiveBorrow $borrow): bool
    {
        if (! $user->can('borrows.approve') || $borrow->status !== BorrowStatus::Requested) {
            return false;
        }

        $borrow->loadMissing('archive.vitalRegister');

        if ($borrow->archive && $borrow->archive->vitalRegister) {
            return $user->can('vital_archives.verify');
        }

        return true;
    }

    public function reject(User $user, ArchiveBorrow $borrow): bool
    {
        if (! $user->can('borrows.approve') || $borrow->status !== BorrowStatus::Requested) {
            return false;
        }

        $borrow->loadMissing('archive.vitalRegister');

        if ($borrow->archive && $borrow->archive->vitalRegister) {
            return $user->can('vital_archives.verify');
        }

        return true;
    }

    public function return(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.return')
            && $borrow->status === BorrowStatus::Borrowed;
    }

    public function take(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.return')
            && $borrow->status === BorrowStatus::Approved;
    }
}
