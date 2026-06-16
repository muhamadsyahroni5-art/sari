<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DisposalApproval extends Model
{
    use HasFactory;

    protected $fillable = [
        'archive_disposal_id',
        'user_id',
        'tahap',
        'keputusan',
        'catatan',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'approved_at' => 'datetime',
        ];
    }

    public function archiveDisposal()
    {
        return $this->belongsTo(ArchiveDisposal::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
