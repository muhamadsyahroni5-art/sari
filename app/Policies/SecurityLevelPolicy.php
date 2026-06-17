<?php

namespace App\Policies;

use App\Models\SecurityLevel;
use App\Models\User;

class SecurityLevelPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('security_levels.view');
    }

    public function view(User $user, SecurityLevel $securityLevel): bool
    {
        return $user->can('security_levels.view');
    }

    public function create(User $user): bool
    {
        return $user->can('security_levels.create');
    }

    public function update(User $user, SecurityLevel $securityLevel): bool
    {
        return $user->can('security_levels.update');
    }

    public function delete(User $user, SecurityLevel $securityLevel): bool
    {
        return $user->can('security_levels.delete');
    }
}
