<?php

namespace App\Policies;

use App\Models\ArchiveFile;
use App\Models\User;

class ArchiveFilePolicy
{
    public function view(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.view');
    }

    public function create(User $user): bool
    {
        return $user->can('archive_files.upload');
    }

    public function delete(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.delete');
    }

    public function download(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.download');
    }

    public function restoreVersion(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.restore_version');
    }
}
