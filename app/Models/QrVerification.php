<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QrVerification extends Model
{
    use HasFactory;

    protected $fillable = [
        'qr_token',
        'verifiable_type',
        'verifiable_id',
        'file_hash',
        'nomor_dokumen',
        'judul_dokumen',
        'status',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
        ];
    }

    public function verifiable()
    {
        return $this->morphTo();
    }
}
