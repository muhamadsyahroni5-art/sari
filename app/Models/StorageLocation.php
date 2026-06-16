<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StorageLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'ruang',
        'rak',
        'box',
        'map',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    protected $appends = ['display_name'];

    public function archives()
    {
        return $this->hasMany(Archive::class);
    }

    public function getDisplayNameAttribute(): string
    {
        $parts = collect([$this->ruang, $this->rak, $this->box, $this->map])->filter()->values();

        return $parts->implode(' / ');
    }
}
