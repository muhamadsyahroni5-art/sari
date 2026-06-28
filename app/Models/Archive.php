<?php

namespace App\Models;

use App\Enums\ArchiveStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Archive extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_arsip',
        'kode_klasifikasi',
        'judul_arsip',
        'uraian',
        'tahun',
        'kode_unit',
        'security_level_id',
        'status',
        'lokasi_fisik',
        'nomor_boks',
        'nomor_rak',
        'storage_location_id',
        'retention_schedule_id',
        'jumlah_berkas',
        'satuan',
        'keterangan',
        'tingkat_perkembangan',
        'created_by',
        'verified_by',
        'verified_at',
        'kriteria_vital',
        'tgl_penetapan_vital',
        'dasar_penetapan_vital',
        'tgl_review_vital_berikutnya',
    ];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'jumlah_berkas' => 'integer',
            'status' => ArchiveStatus::class,
            'verified_at' => 'datetime',
            'kriteria_vital' => 'array',
            'tgl_penetapan_vital' => 'date',
            'tgl_review_vital_berikutnya' => 'date',
        ];
    }

    public function classification()
    {
        return $this->belongsTo(ArchiveClassification::class, 'kode_klasifikasi', 'kode_klasifikasi');
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'kode_unit', 'kode_unit');
    }

    public function securityLevel()
    {
        return $this->belongsTo(SecurityLevel::class);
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
        return $this->hasMany(ArchiveFile::class);
    }

    public function locations()
    {
        return $this->hasMany(ArchiveLocation::class);
    }

    public function storageLocation()
    {
        return $this->belongsTo(StorageLocation::class);
    }

    public function retentionSchedule()
    {
        return $this->belongsTo(RetentionSchedule::class);
    }

    public function tags()
    {
        return $this->belongsToMany(ArchiveTag::class, 'archive_tag_relations', 'archive_id', 'archive_tag_id');
    }

    public function borrows()
    {
        return $this->hasMany(ArchiveBorrow::class);
    }

    public function disposals()
    {
        return $this->hasMany(ArchiveDisposal::class);
    }

    public function digitizations()
    {
        return $this->hasMany(Digitization::class);
    }

    public function vitalRegister()
    {
        return $this->hasOne(VitalArchiveRegister::class);
    }

    public function guardedArchive()
    {
        return $this->hasOne(GuardedArchive::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', ArchiveStatus::Active);
    }

    public function scopeByUnit($query, $kodeUnit)
    {
        return $query->where('kode_unit', $kodeUnit);
    }

    public function scopeByClassification($query, $kodeKlasifikasi)
    {
        return $query->where('kode_klasifikasi', $kodeKlasifikasi);
    }

    public function scopeSearch(Builder $query, ?string $search): Builder
    {
        if (! $search) {
            return $query;
        }

        $driver = $query->getConnection()->getDriverName();

        if ($driver === 'mysql') {
            $mode = preg_match('/^[\w\s]+$/u', $search)
                ? 'IN BOOLEAN MODE'
                : '';

            $terms = explode(' ', $search);
            $searchStr = $mode ? implode('* ', $terms).'*' : $search;

            return $query->whereRaw(
                "MATCH(nomor_arsip, judul_arsip, uraian, keterangan) AGAINST(? {$mode})",
                [$searchStr]
            );
        }

        return $query->where(function ($q) use ($search) {
            $q->where('nomor_arsip', 'like', "%{$search}%")
                ->orWhere('judul_arsip', 'like', "%{$search}%")
                ->orWhere('tahun', 'like', "%{$search}%")
                ->orWhereHas('classification', fn ($cq) => $cq->where('nama_klasifikasi', 'like', "%{$search}%"))
                ->orWhereHas('unit', fn ($uq) => $uq->where('nama_unit', 'like', "%{$search}%"));
        });
    }

    public function scopeVisibleForUser(Builder $query, ?User $user = null): Builder
    {
        $user = $user ?? auth()->user();

        if ($user && ! $user->can('archives.view_all')) {
            $query->where('archives.kode_unit', $user->kode_unit);
        }

        return $query;
    }
}
