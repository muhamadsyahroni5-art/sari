<?php

namespace App\Models;

use App\Enums\DigitizationStatus;
use App\Enums\JenisAlihMedia;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Digitization extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_register',
        'archive_id',
        'lokasi_fisik_gedung',
        'lokasi_fisik_ruang',
        'lokasi_fisik_rak',
        'lokasi_fisik_boks',
        'jumlah_berkas',
        'jumlah_lembar',
        'kondisi_fisik',
        'jenis_alih_media',
        'media_asal',
        'media_hasil',
        'resolusi',
        'dasar_hukum',
        'tgl_mulai',
        'tgl_selesai',
        'ketua_tim',
        'anggota_tim',
        'jumlah_media',
        'lokasi_hasil',
        'satuan',
        'status',
        'catatan',
        'created_by',
        'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_berkas' => 'integer',
            'jumlah_lembar' => 'integer',
            'jumlah_media' => 'integer',
            'anggota_tim' => 'array',
            'tgl_mulai' => 'date',
            'tgl_selesai' => 'date',
            'status' => DigitizationStatus::class,
            'jenis_alih_media' => JenisAlihMedia::class,
            'verified_at' => 'datetime',
        ];
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function files()
    {
        return $this->hasMany(DigitizationFile::class);
    }

    public function ocrResults()
    {
        return $this->hasMany(OcrResult::class);
    }

    public function qualityControls()
    {
        return $this->hasMany(QualityControl::class);
    }

    public function reports()
    {
        return $this->hasMany(DigitizationReport::class);
    }
}
