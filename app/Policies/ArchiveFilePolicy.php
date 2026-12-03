<?php

namespace App\Policies;

use App\Models\ArchiveFile;
use App\Models\SecurityLevel;
use App\Models\User;

class ArchiveFilePolicy
{
    public function view(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.view') && $this->canAccessArchive($user, $archiveFile);
    }

    public function create(User $user): bool
    {
        return $user->can('archive_files.upload');
    }

    public function delete(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.delete') && $this->canAccessArchive($user, $archiveFile);
    }

    public function download(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.download') && $this->canAccessArchive($user, $archiveFile);
    }

    public function restoreVersion(User $user, ArchiveFile $archiveFile): bool
    {
        return $user->can('archive_files.restore_version') && $this->canAccessArchive($user, $archiveFile);
    }

    private function canAccessArchive(User $user, ArchiveFile $archiveFile): bool
    {
        return $archiveFile->archive !== null
            && SecurityLevel::userCanAccessLevel($user, $archiveFile->archive->securityLevel?->level);
    }
}
