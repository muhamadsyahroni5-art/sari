<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Unit extends Model
{
    use HasFactory, SoftDeletes;

    public function getRouteKeyName(): string
    {
        return 'kode_unit';
    }

    protected $fillable = [
        'kode_unit',
        'nama_unit',
        'parent_kode',
        'status',
        'alamat',
        'telepon',
    ];

    public function parent()
    {
        return $this->belongsTo(Unit::class, 'parent_kode', 'kode_unit');
    }

    public function children()
    {
        return $this->hasMany(Unit::class, 'parent_kode', 'kode_unit');
    }

    public function positions()
    {
        return $this->hasMany(Position::class, 'kode_unit', 'kode_unit');
    }

    public function archives()
    {
        return $this->hasMany(Archive::class, 'kode_unit', 'kode_unit');
    }

    public function incomingLetters()
    {
        return $this->hasMany(IncomingLetter::class, 'kode_unit_tujuan', 'kode_unit');
    }

    public function outgoingLetters()
    {
        return $this->hasMany(OutgoingLetter::class, 'kode_unit_pengirim', 'kode_unit');
    }
}
