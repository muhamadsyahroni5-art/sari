<?php

namespace App\Enums;

enum BorrowStatus: string
{
    case Requested = 'requested';
    case Approved = 'approved';
    case Borrowed = 'borrowed';
    case Overdue = 'overdue';
    case Returned = 'returned';
    case Rejected = 'rejected';
}
