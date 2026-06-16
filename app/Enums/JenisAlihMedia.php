<?php

namespace App\Enums;

enum JenisAlihMedia: string
{
    case Scan = 'scan';
    case Foto = 'foto';
    case Microfilm = 'microfilm';
    case Elektronik = 'elektronik';

    public function label(): string
    {
        return match ($this) {
            self::Scan => 'Scan / Pemindaian',
            self::Foto => 'Fotografi Digital',
            self::Microfilm => 'Microfilm',
            self::Elektronik => 'Media Elektronik',
        };
    }
}
