<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ArchiveLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'archive_id',
        'storage_location_id',
        'gedung',
        'ruang',
        'rak',
        'boks',
        'keterangan_tambahan',
        'tanggal_masuk',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_masuk' => 'datetime',
        ];
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }
}
