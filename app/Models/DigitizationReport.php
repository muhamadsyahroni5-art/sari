<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DigitizationReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'digitization_id',
        'nomor_berita_acara',
        'file_path',
        'file_hash',
        'qr_token',
        'signed_by',
        'signed_at',
    ];

    protected function casts(): array
    {
        return [
            'signed_at' => 'datetime',
        ];
    }

    public function digitization()
    {
        return $this->belongsTo(Digitization::class);
    }

    public function signer()
    {
        return $this->belongsTo(User::class, 'signed_by');
    }
}
