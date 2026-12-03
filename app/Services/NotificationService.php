<?php

namespace App\Services;

use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveDisposal;
use App\Models\Digitization;
use App\Models\Disposition;
use App\Models\IncomingLetter;
use App\Models\User;
use App\Notifications\ActionNotification;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class NotificationService
{
    public function sendToUsers(array|Collection $users, string $type, string $message, ?string $actionUrl = null, ?string $icon = null, ?array $additionalData = []): void
    {
        $notification = new ActionNotification($type, $message, $actionUrl, $icon, $additionalData);

        foreach ($users as $user) {
            if ($user instanceof User) {
                $user->notify($notification);
            }
        }
    }

    public function sendToUser(User $user, string $type, string $message, ?string $actionUrl = null, ?string $icon = null, ?array $additionalData = []): void
    {
        $user->notify(new ActionNotification($type, $message, $actionUrl, $icon, $additionalData));
    }

    public function sendToPermission(string $permission, string $type, string $message, ?string $actionUrl = null, ?string $icon = null, ?array $additionalData = [], ?int $excludeUserId = null): void
    {
        $users = User::permission($permission)->get();

        if ($excludeUserId) {
            $users = $users->where('id', '!=', $excludeUserId);
        }

        $this->sendToUsers($users, $type, $message, $actionUrl, $icon, $additionalData);
    }

    public function sendToRole(string $role, string $type, string $message, ?string $actionUrl = null, ?string $icon = null, ?array $additionalData = [], ?int $excludeUserId = null): void
    {
        $users = User::role($role)->get();

        if ($excludeUserId) {
            $users = $users->where('id', '!=', $excludeUserId);
        }

        $this->sendToUsers($users, $type, $message, $actionUrl, $icon, $additionalData);
    }

    protected function resolveSubject(?Model $subject): ?string
    {
        return $subject?->exists ? url('/admin/'.class_basename($subject::class)."s/{$subject->id}") : null;
    }

    public function archiveCreated(Archive $archive): void
    {
        $this->sendToPermission(
            'archives.verify',
            'archive.created',
            "Arsip baru \"{$archive->judul}\" dibuat dan perlu diverifikasi.",
            "/admin/archives/{$archive->id}",
            'archive',
        );
    }

    public function archiveVerified(Archive $archive): void
    {
        if ($archive->creator) {
            $this->sendToUser(
                $archive->creator,
                'archive.verified',
                "Arsip \"{$archive->judul}\" telah diverifikasi dan menunggu persetujuan.",
                "/admin/archives/{$archive->id}",
                'archive',
            );
        }
    }

    public function archiveApproved(Archive $archive): void
    {
        if ($archive->creator) {
            $this->sendToUser(
                $archive->creator,
                'archive.approved',
                "Arsip \"{$archive->judul}\" telah disetujui dan aktif.",
                "/admin/archives/{$archive->id}",
                'archive',
            );
        }
    }

    public function archiveRejected(Archive $archive): void
    {
        if ($archive->creator) {
            $this->sendToUser(
                $archive->creator,
                'archive.rejected',
                "Arsip \"{$archive->judul}\" ditolak dan dikembalikan ke draft.",
                "/admin/archives/{$archive->id}",
                'archive',
            );
        }
    }

    public function archiveRetentionExpired(Archive $archive): void
    {
        $users = User::where('kode_unit', $archive->kode_unit)->get();

        $this->sendToUsers(
            $users,
            'archive.retention_expired',
            "Masa retensi aktif arsip \"{$archive->judul}\" telah habis dan siap dipindahkan ke arsip inaktif.",
            '/admin/inaktif-transfers/create',
            'archive',
        );
    }

    public function borrowRequested(ArchiveBorrow $borrow): void
    {
        $archiveTitle = $borrow->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'borrows.approve',
            'borrow.requested',
            "Peminjaman baru untuk \"{$archiveTitle}\" diajukan oleh {$borrow->peminjam?->name}.",
            "/admin/borrowings/{$borrow->id}",
            'borrow',
        );

        $borrow->loadMissing('archive.vitalRegister');
        if ($borrow->archive && $borrow->archive->vitalRegister) {
            $this->sendToPermission(
                'vital_archives.verify',
                'borrow.requested',
                "Peminjaman arsip vital \"{$archiveTitle}\" diajukan oleh {$borrow->peminjam?->name} dan memerlukan persetujuan.",
                "/admin/borrowings/{$borrow->id}",
                'borrow',
            );
        }
    }

    public function borrowApproved(ArchiveBorrow $borrow): void
    {
        $archiveTitle = $borrow->archive?->judul ?? 'Arsip';
        if ($borrow->peminjam) {
            $this->sendToUser(
                $borrow->peminjam,
                'borrow.approved',
                "Peminjaman \"{$archiveTitle}\" telah disetujui. Silakan ambil arsip.",
                "/admin/borrowings/{$borrow->id}",
                'borrow',
            );
        }
    }

    public function borrowNeedsRevision(ArchiveBorrow $borrow): void
    {
        $archiveTitle = $borrow->archive?->judul ?? 'Arsip';
        if ($borrow->peminjam) {
            $this->sendToUser(
                $borrow->peminjam,
                'borrow.needs_revision',
                "Peminjaman \"{$archiveTitle}\" memerlukan perbaikan.",
                "/admin/borrowings/{$borrow->id}",
                'borrow',
            );
        }
    }

    public function borrowRejected(ArchiveBorrow $borrow): void
    {
        $archiveTitle = $borrow->archive?->judul ?? 'Arsip';
        if ($borrow->peminjam) {
            $this->sendToUser(
                $borrow->peminjam,
                'borrow.rejected',
                "Peminjaman \"{$archiveTitle}\" telah ditolak.",
                "/admin/borrowings/{$borrow->id}",
                'borrow',
            );
        }
    }

    public function borrowReturned(ArchiveBorrow $borrow): void
    {
        $archiveTitle = $borrow->archive?->judul ?? 'Arsip';
        if ($borrow->penyetuju) {
            $this->sendToUser(
                $borrow->penyetuju,
                'borrow.returned',
                "Arsip \"{$archiveTitle}\" telah dikembalikan oleh {$borrow->peminjam?->name}.",
                "/admin/borrowings/{$borrow->id}",
                'borrow',
            );
        }
    }

    public function disposalProposed(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'disposals.review',
            'disposal.proposed',
            "Usulan pemusnahan \"{$archiveTitle}\" diajukan dan perlu direview.",
            "/admin/disposals/{$disposal->id}",
            'disposal',
        );
    }

    public function disposalReviewed(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'disposals.approve',
            'disposal.reviewed',
            "Usulan pemusnahan \"{$archiveTitle}\" telah direview dan menunggu persetujuan akhir.",
            "/admin/disposals/{$disposal->id}",
            'disposal',
        );
    }

    public function disposalApproved(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        if ($disposal->creator) {
            $this->sendToUser(
                $disposal->creator,
                'disposal.approved',
                "Usulan pemusnahan \"{$archiveTitle}\" telah disetujui. Silakan laksanakan.",
                "/admin/disposals/{$disposal->id}",
                'disposal',
            );
        }
    }

    public function disposalRejected(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        if ($disposal->creator) {
            $this->sendToUser(
                $disposal->creator,
                'disposal.rejected',
                "Usulan pemusnahan \"{$archiveTitle}\" ditolak.",
                "/admin/disposals/{$disposal->id}",
                'disposal',
            );
        }
    }

    public function disposalDestroyed(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        if ($disposal->creator) {
            $this->sendToUser(
                $disposal->creator,
                'disposal.destroyed',
                "Arsip \"{$archiveTitle}\" telah dimusnahkan.",
                "/admin/disposals/{$disposal->id}",
                'disposal',
            );
        }
    }

    public function disposalTransferred(ArchiveDisposal $disposal): void
    {
        $archiveTitle = $disposal->archive?->judul ?? 'Arsip';
        if ($disposal->creator) {
            $this->sendToUser(
                $disposal->creator,
                'disposal.transferred',
                "Arsip \"{$archiveTitle}\" telah ditransfer.",
                "/admin/disposals/{$disposal->id}",
                'disposal',
            );
        }
    }

    public function digitizationRegistered(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'digitizations.verify',
            'digitization.registered',
            "Registrasi alih media baru untuk \"{$archiveTitle}\" perlu diproses.",
            "/admin/digitizations/{$digitization->id}",
            'digitization',
        );
    }

    public function digitizationQcApproved(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        if ($digitization->creator) {
            $this->sendToUser(
                $digitization->creator,
                'digitization.qc_approved',
                "QC alih media \"{$archiveTitle}\" dinyatakan lolos.",
                "/admin/digitizations/{$digitization->id}",
                'digitization',
            );
        }
    }

    public function digitizationQcRejected(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        if ($digitization->creator) {
            $this->sendToUser(
                $digitization->creator,
                'digitization.qc_rejected',
                "QC alih media \"{$archiveTitle}\" ditolak, perlu perbaikan.",
                "/admin/digitizations/{$digitization->id}",
                'digitization',
            );
        }
    }

    public function digitizationVerified(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'digitizations.approve',
            'digitization.verified',
            "Alih media \"{$archiveTitle}\" telah diverifikasi dan menunggu persetujuan akhir.",
            "/admin/digitizations/{$digitization->id}",
            'digitization',
        );
    }

    public function digitizationApproved(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        if ($digitization->creator) {
            $this->sendToUser(
                $digitization->creator,
                'digitization.approved',
                "Alih media \"{$archiveTitle}\" telah disetujui.",
                "/admin/digitizations/{$digitization->id}",
                'digitization',
            );
        }
    }

    public function digitizationRejected(Digitization $digitization): void
    {
        $archiveTitle = $digitization->archive?->judul ?? 'Arsip';
        if ($digitization->creator) {
            $this->sendToUser(
                $digitization->creator,
                'digitization.rejected',
                "Alih media \"{$archiveTitle}\" ditolak, perlu perbaikan.",
                "/admin/digitizations/{$digitization->id}",
                'digitization',
            );
        }
    }

    public function vitalArchiveRegistered($register): void
    {
        $archiveTitle = $register->archive?->judul ?? 'Arsip';
        $this->sendToPermission(
            'vital_archives.verify',
            'vital_archive.registered',
            "Registrasi arsip vital baru untuk \"{$archiveTitle}\" perlu diverifikasi.",
            "/admin/vital-archives/{$register->id}",
            'vital_archive',
        );
    }

    public function dispositionCreated(Disposition $disposition): void
    {
        $letterInfo = $disposition->incomingLetter?->perihal ?? $disposition->instruksi ?? 'Disposisi';
        $unit = $disposition->kepadaUnit;

        if ($unit) {
            $users = User::where('kode_unit', $unit->kode_unit)->get();
            $this->sendToUsers(
                $users,
                'disposition.created',
                "Disposisi baru: \"{$letterInfo}\" ditujukan ke unit {$unit->nama_unit}.",
                "/admin/dispositions/{$disposition->id}",
                'disposition',
            );
        } else {
            $this->sendToPermission(
                'dispositions.update',
                'disposition.created',
                "Disposisi baru: \"{$letterInfo}\" perlu ditindaklanjuti.",
                "/admin/dispositions/{$disposition->id}",
                'disposition',
            );
        }
    }

    public function dispositionCompleted(Disposition $disposition): void
    {
        $letterInfo = $disposition->incomingLetter?->perihal ?? $disposition->instruksi ?? 'Disposisi';
        if ($disposition->dariUser) {
            $this->sendToUser(
                $disposition->dariUser,
                'disposition.completed',
                "Disposisi \"{$letterInfo}\" telah diselesaikan oleh unit tujuan.",
                "/admin/dispositions/{$disposition->id}",
                'disposition',
            );
        }
    }

    public function dispositionCancelled(Disposition $disposition): void
    {
        $letterInfo = $disposition->incomingLetter?->perihal ?? $disposition->instruksi ?? 'Disposisi';
        $unit = $disposition->kepadaUnit;

        if ($unit) {
            $users = User::where('kode_unit', $unit->kode_unit)->get();
            $this->sendToUsers(
                $users,
                'disposition.cancelled',
                "Disposisi \"{$letterInfo}\" telah dibatalkan.",
                "/admin/dispositions/{$disposition->id}",
                'disposition',
            );
        }
    }

    public function letterCreated(IncomingLetter $letter): void
    {
        $this->sendToPermission(
            'incoming_letters.verify',
            'letter.created',
            "Surat masuk baru: \"{$letter->perihal}\" perlu diverifikasi.",
            "/admin/incoming-letters/{$letter->id}",
            'mail',
        );
    }

    public function letterVerified(IncomingLetter $letter): void
    {
        if ($letter->creator) {
            $this->sendToUser(
                $letter->creator,
                'letter.verified',
                "Surat masuk \"{$letter->perihal}\" telah diverifikasi.",
                "/admin/incoming-letters/{$letter->id}",
                'mail',
            );
        }
    }
}
