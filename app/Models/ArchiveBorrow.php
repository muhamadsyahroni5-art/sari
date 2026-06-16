<?php

namespace App\Models;

use App\Enums\BorrowStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveBorrow extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'archive_id',
        'peminjam_id',
        'disetujui_by',
        'status',
        'alasan_peminjaman',
        'tanggal_pinjam',
        'tanggal_kembali',
        'batas_waktu',
        'catatan_persetujuan',
    ];

    protected function casts(): array
    {
        return [
            'status' => BorrowStatus::class,
            'tanggal_pinjam' => 'date',
            'tanggal_kembali' => 'date',
            'batas_waktu' => 'date',
        ];
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }

    public function peminjam()
    {
        return $this->belongsTo(User::class, 'peminjam_id');
    }

    public function penyetuju()
    {
        return $this->belongsTo(User::class, 'disetujui_by');
    }

    public function histories()
    {
        return $this->hasMany(ArchiveBorrowHistory::class);
    }
}
