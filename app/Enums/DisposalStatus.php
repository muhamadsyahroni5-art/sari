<?php

namespace App\Enums;

enum DisposalStatus: string
{
    case Identified = 'identified';
    case Proposed = 'proposed';
    case Reviewed = 'reviewed';
    case Approved = 'approved';
    case Destroyed = 'destroyed';
    case Transferred = 'transferred';
    case Rejected = 'rejected';
}
