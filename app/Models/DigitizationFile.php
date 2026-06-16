<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DigitizationFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'digitization_id',
        'nama_file',
        'file_path',
        'mime_type',
        'file_size',
        'file_hash',
        'halaman',
        'urutan',
        'original_name',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'halaman' => 'integer',
            'urutan' => 'integer',
        ];
    }

    public function digitization()
    {
        return $this->belongsTo(Digitization::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function ocrResults()
    {
        return $this->hasMany(OcrResult::class);
    }
}
