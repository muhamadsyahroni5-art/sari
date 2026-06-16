<?php

namespace App\Enums;

enum RetentionFinalAction: string
{
    case Musnah = 'musnah';
    case Permanen = 'permanen';
    case DinilaiKembali = 'dinilai_kembali';
}
