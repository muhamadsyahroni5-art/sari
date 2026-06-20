<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VitalArchiveEditRequest extends Model
{
    protected $fillable = [
        'vital_archive_register_id',
        'requested_by',
        'reviewed_by',
        'old_data',
        'new_data',
        'status',
        'notes',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'old_data' => 'array',
            'new_data' => 'array',
            'reviewed_at' => 'datetime',
        ];
    }

    public function register()
    {
        return $this->belongsTo(VitalArchiveRegister::class, 'vital_archive_register_id');
    }

    public function requester()
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
