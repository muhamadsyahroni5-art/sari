<?php

namespace App\Models;

use App\Enums\LetterStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class IncomingLetter extends Model
{
    use HasFactory, SoftDeletes;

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

    public static function nextAgendaNumber(?int $tahun = null): string
    {
        $tahun = $tahun ?? (int) now()->format('Y');
        $last = self::withTrashed()
            ->whereYear('created_at', $tahun)
            ->where('nomor_agenda', 'like', "SM/{$tahun}/%")
            ->orderBy('id', 'desc')
            ->value('nomor_agenda');

        $urut = 1;
        if ($last && preg_match('/\/(\d+)$/', $last, $m)) {
            $urut = (int) $m[1] + 1;
        }

        return sprintf('SM/%s/%03d', $tahun, $urut);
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

    public function dispositions()
    {
        return $this->hasMany(Disposition::class);
    }

    public function activityLogs()
    {
        return $this->morphMany(ActivityLog::class, 'subject');
    }
}
