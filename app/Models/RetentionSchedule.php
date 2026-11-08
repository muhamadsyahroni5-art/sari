<?php

namespace App\Models;

use App\Enums\ArchiveStatus;
use App\Enums\RetentionFinalAction;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class RetentionSchedule extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'classification_id',
        'kode_klasifikasi',
        'jenis_arsip',
        'retensi_aktif_tahun',
        'retensi_inaktif_tahun',
        'nasib_akhir',
        'dasar_pertimbangan',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'retensi_aktif_tahun' => 'integer',
            'retensi_inaktif_tahun' => 'integer',
            'nasib_akhir' => RetentionFinalAction::class,
            'is_active' => 'boolean',
        ];
    }

    public function classification()
    {
        return $this->belongsTo(ArchiveClassification::class, 'classification_id');
    }

    public function archives()
    {
        return $this->hasMany(Archive::class, 'retention_schedule_id');
    }

    /**
     * Status arsip berdasarkan tahun arsip dan masa retensi aktif.
     */
    public function statusForYear(?int $tahun): ?ArchiveStatus
    {
        if ($tahun === null) {
            return null;
        }

        return now()->year >= $tahun + $this->retensi_aktif_tahun
            ? ArchiveStatus::Inactive
            : ArchiveStatus::Active;
    }
}
