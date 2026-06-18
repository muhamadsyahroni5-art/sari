<?php

namespace App\Enums;

enum VitalProtectionMethod: string
{
    case Duplication = 'duplication';
    case Dispersal = 'dispersal';
    case Digitization = 'digitization';
    case Insurance = 'insurance';
    case SpecialStorage = 'special_storage';

    public function label(): string
    {
        return match ($this) {
            self::Duplication => 'Duplikasi',
            self::Dispersal => 'Dispersal (Penyebaran)',
            self::Digitization => 'Digitalisasi/Alih Media',
            self::Insurance => 'Asuransi',
            self::SpecialStorage => 'Penyimpanan Khusus',
        };
    }
}
