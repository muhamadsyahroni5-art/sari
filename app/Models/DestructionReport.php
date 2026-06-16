<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DestructionReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'archive_disposal_id',
        'nomor_berita_acara',
        'tanggal_musnah',
        'cara_musnah',
        'file_path',
        'executed_by',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_musnah' => 'date',
        ];
    }

    public function archiveDisposal()
    {
        return $this->belongsTo(ArchiveDisposal::class);
    }

    public function executedBy()
    {
        return $this->belongsTo(User::class, 'executed_by');
    }
}
