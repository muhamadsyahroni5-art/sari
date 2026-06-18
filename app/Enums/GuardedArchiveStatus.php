<?php

namespace App\Enums;

enum GuardedArchiveStatus: string
{
    case Identified = 'identified';
    case Filed = 'filed';
    case Reported = 'reported';
    case Submitted = 'submitted';

    public function label(): string
    {
        return match ($this) {
            self::Identified => 'Teridentifikasi',
            self::Filed => 'Tersusun (Pemberkasan)',
            self::Reported => 'Terdokumentasi (Pelaporan)',
            self::Submitted => 'Terserahkan ke ANRI',
        };
    }
}
