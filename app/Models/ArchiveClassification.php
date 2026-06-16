<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveClassification extends Model
{
    use HasFactory, SoftDeletes;

    public function getRouteKeyName(): string
    {
        return 'kode_klasifikasi';
    }

    protected $fillable = [
        'kode_klasifikasi',
        'nama_klasifikasi',
        'uraian',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function retentionSchedules()
    {
        return $this->hasMany(RetentionSchedule::class, 'classification_id', 'id');
    }

    public function archives()
    {
        return $this->hasMany(Archive::class, 'kode_klasifikasi', 'kode_klasifikasi');
    }
}
