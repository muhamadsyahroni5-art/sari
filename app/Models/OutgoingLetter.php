<?php

namespace App\Models;

use App\Enums\LetterStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class OutgoingLetter extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_agenda',
        'nomor_surat',
        'tanggal_surat',
        'perihal',
        'tujuan',
        'isi_surat',
        'keterangan',
        'kode_klasifikasi',
        'kode_unit_pengirim',
        'tingkat_keamanan',
        'sifat',
        'jenis_naskah',
        'tembusan',
        'status',
        'lampiran',
        'catatan',
        'created_by',
        'reviewed_by',
        'approved_by',
        'approved_at',
        'signed_by',
        'signed_at',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_surat' => 'date',
            'status' => LetterStatus::class,
            'approved_at' => 'datetime',
            'signed_at' => 'datetime',
            'sent_at' => 'datetime',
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

    public static function nextAgendaNumber(?int $tahun = null): string
    {
        $tahun = $tahun ?? (int) now()->format('Y');
        $last = self::withTrashed()
            ->whereYear('created_at', $tahun)
            ->where('nomor_agenda', 'like', "SK/{$tahun}/%")
            ->orderBy('id', 'desc')
            ->value('nomor_agenda');

        $urut = 1;
        if ($last && preg_match('/\/(\d+)$/', $last, $m)) {
            $urut = (int) $m[1] + 1;
        }

        return sprintf('SK/%s/%03d', $tahun, $urut);
    }

    public function classification()
    {
        return $this->belongsTo(ArchiveClassification::class, 'kode_klasifikasi', 'kode_klasifikasi');
    }

    public function unitPengirim()
    {
        return $this->belongsTo(Unit::class, 'kode_unit_pengirim', 'kode_unit');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function signer()
    {
        return $this->belongsTo(User::class, 'signed_by');
    }

    public function files()
    {
        return $this->hasMany(OutgoingLetterFile::class);
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }
}
