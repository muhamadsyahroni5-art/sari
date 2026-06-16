<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QualityControl extends Model
{
    use HasFactory;

    protected $fillable = [
        'digitization_id',
        'qc_by',
        'hasil',
        'catatan_qc',
        'rekomendasi_perbaikan',
        'qc_at',
    ];

    protected function casts(): array
    {
        return [
            'qc_at' => 'datetime',
        ];
    }

    public function digitization()
    {
        return $this->belongsTo(Digitization::class);
    }

    public function qcBy()
    {
        return $this->belongsTo(User::class, 'qc_by');
    }
}
