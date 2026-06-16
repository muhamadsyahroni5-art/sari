<?php

namespace App\Enums;

enum DigitizationStatus: string
{
    case Register = 'register';
    case Scan = 'scan';
    case Ocr = 'ocr';
    case Qc = 'qc';
    case Revision = 'revision';
    case Verification = 'verification';
    case Approved = 'approved';
}
