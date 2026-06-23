<?php

namespace App\Policies;

use App\Models\User;
use App\Models\VitalArchiveRegister;

class VitalArchiveRegisterPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('vital_archives.view');
    }

    public function view(User $user, VitalArchiveRegister $register): bool
    {
        if (! $user->can('vital_archives.view')) {
            return false;
        }

        if ($user->can('archives.view_all')) {
            return true;
        }

        return $user->kode_unit === $register->unit_pengolah;
    }

    public function create(User $user): bool
    {
        return $user->can('vital_archives.create');
    }

    public function update(User $user, VitalArchiveRegister $register): bool
    {
        if ($user->hasRole('super_admin')) {
            return $user->can('vital_archives.update');
        }

        if ($user->hasRole('petugas_pengolah')) {
            return $user->can('vital_archives.update');
        }

        return $user->can('vital_archives.update') && is_null($register->verified_at);
    }

    public function delete(User $user, VitalArchiveRegister $register): bool
    {
        if ($user->hasRole('super_admin')) {
            return $user->can('vital_archives.delete');
        }

        return $user->can('vital_archives.delete') && is_null($register->verified_at);
    }

    public function verify(User $user, VitalArchiveRegister $register): bool
    {
        return $user->can('vital_archives.verify');
    }

    public function evaluate(User $user, VitalArchiveRegister $register): bool
    {
        return $user->can('vital_archives.evaluate');
    }

    public function protection(User $user, VitalArchiveRegister $register): bool
    {
        return $user->can('vital_archives.protection');
    }

    public function recovery(User $user, VitalArchiveRegister $register): bool
    {
        return $user->can('vital_archives.recovery');
    }
}
