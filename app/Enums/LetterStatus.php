<?php

namespace App\Enums;

enum LetterStatus: string
{
    case Draft = 'draft';
    case Registered = 'registered';
    case Verified = 'verified';
    case Disposition = 'disposition';
    case Review = 'review';
    case Approval = 'approval';
    case Signed = 'signed';
    case Sent = 'sent';
    case Archived = 'archived';
    case Completed = 'completed';
}
