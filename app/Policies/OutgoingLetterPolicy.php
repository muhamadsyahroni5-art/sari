<?php

namespace App\Policies;

use App\Models\OutgoingLetter;
use App\Models\User;

class OutgoingLetterPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('outgoing_letters.view');
    }

    public function view(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.view');
    }

    public function create(User $user): bool
    {
        return $user->can('outgoing_letters.create');
    }

    public function update(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.update');
    }

    public function delete(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.delete');
    }

    public function review(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.review');
    }

    public function approve(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.approve');
    }

    public function sign(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.sign');
    }

    public function send(User $user, OutgoingLetter $outgoingLetter): bool
    {
        return $user->can('outgoing_letters.send');
    }
}
