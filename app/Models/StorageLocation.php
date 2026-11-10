<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StorageLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'kode_unit',
        'tahun',
        'indeks',
        'kode_klasifikasi',
        'nomor_berkas',
        'ruang',
        'rak',
        'box',
        'map',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
        ];
    }

    protected $appends = ['display_name'];

    public function archives()
    {
        return $this->hasMany(Archive::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'kode_unit', 'kode_unit');
    }

    public function classification()
    {
        return $this->belongsTo(ArchiveClassification::class, 'kode_klasifikasi', 'kode_klasifikasi');
    }

    public function getDisplayNameAttribute(): string
    {
        $parts = collect([$this->ruang, $this->rak, $this->box, $this->map])->filter()->values();

        return $parts->implode(' / ');
    }
}
