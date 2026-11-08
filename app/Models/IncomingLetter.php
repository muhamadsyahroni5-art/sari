<?php

namespace App\Models;

use App\Enums\LetterStatus;
use App\Models\Concerns\HasAgendaNumber;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class IncomingLetter extends Model
{
    use HasAgendaNumber, HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_agenda',
        'nomor_surat',
        'tanggal_surat',
        'tanggal_diterima',
        'pengirim',
        'perihal',
        'isi_ringkas',
        'indeks',
        'keterangan',
        'penerima',
        'kode_klasifikasi',
        'kode_unit_tujuan',
        'tingkat_keamanan',
        'sifat',
        'nomor_berkas',
        'tembusan',
        'status',
        'archive_id',
        'lampiran',
        'catatan',
        'created_by',
        'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_surat' => 'date',
            'tanggal_diterima' => 'date',
            'status' => LetterStatus::class,
            'verified_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $letter) {
            if (! $letter->nomor_agenda) {
                $letter->nomor_agenda = self::nextAgendaNumber();
            }
        });
    }

    protected static function agendaPrefix(): string
    {
        return 'SM';
    }

    public function classification()
    {
        return $this->belongsTo(ArchiveClassification::class, 'kode_klasifikasi', 'kode_klasifikasi');
    }

    public function unitTujuan()
    {
        return $this->belongsTo(Unit::class, 'kode_unit_tujuan', 'kode_unit');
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
        return $this->hasMany(IncomingLetterFile::class);
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }

    public function dispositions()
    {
        return $this->hasMany(Disposition::class);
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }
}
