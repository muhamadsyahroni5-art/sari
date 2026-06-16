<?php

namespace App\Enums;

enum SecurityLevel: string
{
    case Terbuka = 'terbuka';
    case Terbatas = 'terbatas';
    case Rahasia = 'rahasia';
    case SangatRahasia = 'sangat_rahasia';
}
