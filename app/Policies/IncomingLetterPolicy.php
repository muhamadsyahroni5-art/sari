<?php

namespace App\Policies;

use App\Models\IncomingLetter;
use App\Models\User;

class IncomingLetterPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('incoming_letters.view');
    }

    public function view(User $user, IncomingLetter $incomingLetter): bool
    {
        return $user->can('incoming_letters.view');
    }

    public function create(User $user): bool
    {
        return $user->can('incoming_letters.create');
    }

    public function update(User $user, IncomingLetter $incomingLetter): bool
    {
        return $user->can('incoming_letters.update');
    }

    public function delete(User $user, IncomingLetter $incomingLetter): bool
    {
        return $user->can('incoming_letters.delete');
    }

    public function verify(User $user, IncomingLetter $incomingLetter): bool
    {
        return $user->can('incoming_letters.verify');
    }
}
