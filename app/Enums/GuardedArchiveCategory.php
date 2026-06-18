<?php

namespace App\Enums;

enum GuardedArchiveCategory: string
{
    case Kependudukan = 'kependudukan';
    case Kewilayahan = 'kewilayahan';
    case Kepulauan = 'kepulauan';
    case Perbatasan = 'perbatasan';
    case PerjanjianInternasional = 'perjanjian_internasional';
    case KontrakKarya = 'kontrak_karya';
    case MasalahPemerintahanStrategis = 'masalah_pemerintahan_strategis';

    public function label(): string
    {
        return match ($this) {
            self::Kependudukan => 'Kependudukan',
            self::Kewilayahan => 'Kewilayahan',
            self::Kepulauan => 'Kepulauan',
            self::Perbatasan => 'Perbatasan',
            self::PerjanjianInternasional => 'Perjanjian Internasional',
            self::KontrakKarya => 'Kontrak Karya',
            self::MasalahPemerintahanStrategis => 'Masalah Pemerintahan Strategis',
        };
    }
}
