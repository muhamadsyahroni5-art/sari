<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ArchiveBorrowHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'archive_borrow_id',
        'status_dari',
        'status_ke',
        'user_id',
        'keterangan',
    ];

    public function archiveBorrow()
    {
        return $this->belongsTo(ArchiveBorrow::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
