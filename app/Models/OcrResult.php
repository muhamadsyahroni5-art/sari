<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OcrResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'digitization_id',
        'digitization_file_id',
        'full_text',
        'rekomendasi_nomor_surat',
        'rekomendasi_tanggal',
        'rekomendasi_perihal',
        'confidence_score',
        'status',
        'error_message',
        'durasi_proses_detik',
    ];

    protected function casts(): array
    {
        return [
            'rekomendasi_tanggal' => 'date',
            'confidence_score' => 'float',
            'durasi_proses_detik' => 'integer',
        ];
    }

    public function digitization()
    {
        return $this->belongsTo(Digitization::class);
    }

    public function digitizationFile()
    {
        return $this->belongsTo(DigitizationFile::class);
    }
}
