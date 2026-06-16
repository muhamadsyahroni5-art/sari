<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class StorageDisk extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nama_disk',
        'driver',
        'config',
        'is_default',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'config' => 'json',
            'is_default' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
