<?php

namespace App\Enums;

enum ArchiveStatus: string
{
    case Draft = 'draft';
    case Verification = 'verification';
    case Active = 'active';
    case Inactive = 'inactive';
    case Vital = 'vital';
    case Permanent = 'permanent';
    case Destroyed = 'destroyed';
}
