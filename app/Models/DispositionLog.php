<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DispositionLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'disposition_id',
        'user_id',
        'aksi',
        'keterangan',
    ];

    public function disposition()
    {
        return $this->belongsTo(Disposition::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
