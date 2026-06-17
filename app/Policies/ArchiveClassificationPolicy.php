<?php

namespace App\Policies;

use App\Models\ArchiveClassification;
use App\Models\User;

class ArchiveClassificationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('classifications.view');
    }

    public function view(User $user, ArchiveClassification $classification): bool
    {
        return $user->can('classifications.view');
    }

    public function create(User $user): bool
    {
        return $user->can('classifications.create');
    }

    public function update(User $user, ArchiveClassification $classification): bool
    {
        return $user->can('classifications.update');
    }

    public function delete(User $user, ArchiveClassification $classification): bool
    {
        return $user->can('classifications.delete');
    }
}
