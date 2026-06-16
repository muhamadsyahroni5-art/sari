<?php

namespace App\Enums;

enum BorrowStatus: string
{
    case Requested = 'requested';
    case Approved = 'approved';
    case Borrowed = 'borrowed';
    case Overdue = 'overdue';
    case Returned = 'returned';
    case NeedsRevision = 'needs_revision';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Requested => 'Menunggu',
            self::Approved => 'Disetujui',
            self::Borrowed => 'Dipinjam',
            self::Overdue => 'Terlambat',
            self::Returned => 'Dikembalikan',
            self::NeedsRevision => 'Perlu Revisi',
            self::Rejected => 'Ditolak',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Requested => 'warning',
            self::Approved => 'info',
            self::Borrowed => 'primary',
            self::Overdue => 'error',
            self::Returned => 'success',
            self::NeedsRevision => 'warning',
            self::Rejected => 'error',
        };
    }
}
