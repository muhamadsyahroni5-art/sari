<?php

namespace App\Policies;

use App\Models\ArchiveBorrow;
use App\Models\User;

class ArchiveBorrowPolicy
{
    public function view(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.view') && ($user->id === $borrow->peminjam_id || $user->can('borrows.approve'));
    }

    public function request(User $user): bool
    {
        return $user->can('borrows.request');
    }

    public function approve(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.approve');
    }

    public function return(User $user, ArchiveBorrow $borrow): bool
    {
        return $user->can('borrows.return');
    }
}
