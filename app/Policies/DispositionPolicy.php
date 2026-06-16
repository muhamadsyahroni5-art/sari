<?php

namespace App\Policies;

use App\Models\Disposition;
use App\Models\User;

class DispositionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('dispositions.view');
    }

    public function view(User $user, Disposition $disposition): bool
    {
        return $user->can('dispositions.view');
    }

    public function create(User $user): bool
    {
        return $user->can('dispositions.create');
    }

    public function update(User $user, Disposition $disposition): bool
    {
        return $user->can('dispositions.update');
    }

    public function complete(User $user, Disposition $disposition): bool
    {
        return $user->can('dispositions.complete');
    }

    public function cancel(User $user, Disposition $disposition): bool
    {
        return $user->can('dispositions.cancel');
    }
}
