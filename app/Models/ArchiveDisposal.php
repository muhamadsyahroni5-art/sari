<?php

namespace App\Models;

use App\Enums\DisposalStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveDisposal extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_usul',
        'archive_id',
        'jenis',
        'status',
        'alasan',
        'referensi_jra',
        'lembaga_tujuan',
        'tanggal_destroy',
        'tanggal_transfer',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'status' => DisposalStatus::class,
            'tanggal_destroy' => 'datetime',
            'tanggal_transfer' => 'datetime',
        ];
    }

    public function archive()
    {
        // Arsip yang dimusnahkan soft-deleted; relasi tetap harus terbaca untuk jejak audit.
        return $this->belongsTo(Archive::class)->withTrashed();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approvals()
    {
        return $this->hasMany(DisposalApproval::class);
    }

    public function destructionReport()
    {
        return $this->hasOne(DestructionReport::class);
    }

    public function transferReport()
    {
        return $this->hasOne(TransferReport::class);
    }
}
