<?php

namespace App\Models;

use App\Enums\DispositionStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Disposition extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_disposisi',
        'incoming_letter_id',
        'dari_user_id',
        'kepada_kode_unit',
        'catatan_instruksi',
        'jenis_instruksi',
        'tujuan_lainnya',
        'lampiran',
        'deadline_tindak_lanjut',
        'status',
        'bukti_tindak_lanjut',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'deadline_tindak_lanjut' => 'date',
            'status' => DispositionStatus::class,
            'completed_at' => 'datetime',
        ];
    }

    public function incomingLetter()
    {
        return $this->belongsTo(IncomingLetter::class);
    }

    public function dariUser()
    {
        return $this->belongsTo(User::class, 'dari_user_id');
    }

    public function kepadaUnit()
    {
        return $this->belongsTo(Unit::class, 'kepada_kode_unit', 'kode_unit');
    }

    public function units()
    {
        return $this->belongsToMany(Unit::class, 'disposition_units', 'disposition_id', 'kode_unit', 'id', 'kode_unit');
    }

    public function logs()
    {
        return $this->hasMany(DispositionLog::class);
    }
}
