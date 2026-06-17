<?php

namespace App\Policies;

use App\Models\StorageLocation;
use App\Models\User;

class StorageLocationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('storage_locations.view');
    }

    public function view(User $user, StorageLocation $storageLocation): bool
    {
        return $user->can('storage_locations.view');
    }

    public function create(User $user): bool
    {
        return $user->can('storage_locations.create');
    }

    public function update(User $user, StorageLocation $storageLocation): bool
    {
        return $user->can('storage_locations.update');
    }

    public function delete(User $user, StorageLocation $storageLocation): bool
    {
        return $user->can('storage_locations.delete');
    }
}
