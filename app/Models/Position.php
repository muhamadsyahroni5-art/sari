<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Position extends Model
{
    use HasFactory, SoftDeletes;

    public function getRouteKeyName(): string
    {
        return 'kode_jabatan';
    }

    protected $fillable = [
        'kode_jabatan',
        'nama_jabatan',
        'kode_unit',
        'level',
        'deskripsi',
    ];

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'kode_unit', 'kode_unit');
    }

    public function hasUnit(): bool
    {
        return ! is_null($this->kode_unit);
    }

    public function users()
    {
        return $this->hasMany(User::class, 'position_id');
    }
}
