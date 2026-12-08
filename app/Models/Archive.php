<?php

namespace App\Models;

use App\Enums\ArchiveStatus;
use App\Enums\BorrowStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Archive extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        static::creating(function (Archive $archive) {
            if ($archive->berkas_id && ! $archive->nomor_item) {
                $archive->nomor_item = (int) static::withTrashed()->where('berkas_id', $archive->berkas_id)->max('nomor_item') + 1;
            }
        });

        static::created(function (Archive $archive) {
            $archive->recordLocationHistory();
        });

        static::updated(function (Archive $archive) {
            if ($archive->wasChanged('storage_location_id')) {
                $archive->recordLocationHistory();
            }
        });
    }

    public function recordLocationHistory(): void
    {
        if (! $this->storage_location_id) {
            return;
        }

        $location = StorageLocation::withTrashed()->find($this->storage_location_id);

        if (! $location) {
            return;
        }

        $this->locations()->create([
            'storage_location_id' => $location->id,
            'ruang' => $location->ruang,
            'rak' => $location->rak,
            'boks' => $location->box,
            'tanggal_masuk' => now(),
        ]);
    }

    protected $fillable = [
        'berkas_id',
        'nomor_item',
        'nomor_arsip',
        'kode_klasifikasi',
        'judul_arsip',
        'uraian',
        'tahun',
        'tanggal_naskah',
        'kode_unit',
        'security_level_id',
        'status',
        'kategori_arsip',
        'media_simpan',
        'metode_pelindungan',
        'lokasi_simpan_khusus',
        'status_hukum',
        'jangka_simpan',
        'kategori_terjaga',
        'dasar_penetapan',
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
            'tanggal_naskah' => 'date',
            'jumlah_berkas' => 'integer',
            'status' => ArchiveStatus::class,
            'metode_pelindungan' => 'array',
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

    public function berkas()
    {
        return $this->belongsTo(ArchiveBerkas::class, 'berkas_id');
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
        return $this->belongsTo(StorageLocation::class)->withTrashed();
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

    public function transfers()
    {
        return $this->belongsToMany(ArchiveTransfer::class, 'archive_transfer_items')->withTimestamps();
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

        if ($user) {
            $maxLevel = SecurityLevel::maxLevelForUser($user);

            $query->where(function (Builder $securityQuery) use ($maxLevel) {
                $securityQuery->whereNull('security_level_id')
                    ->orWhereHas('securityLevel', fn (Builder $levelQuery) => $levelQuery->where('level', '<=', $maxLevel));
            });
        }

        return $query;
    }

    public function isCurrentlyBorrowed(): bool
    {
        return static::whereKey($this->getKey())->currentlyBorrowed()->exists();
    }

    public function scopeCurrentlyBorrowed(Builder $query): Builder
    {
        return $query->whereHas('borrows', fn (Builder $borrowQuery) => $borrowQuery->whereIn('status', [
            BorrowStatus::Approved->value,
            BorrowStatus::Borrowed->value,
            BorrowStatus::Overdue->value,
        ]));
    }

    public function scopeRetentionExpired(Builder $query): Builder
    {
        return $query->whereNotNull('retention_schedule_id')
            ->whereHas('retentionSchedule', fn (Builder $retentionQuery) => $retentionQuery->whereRaw(
                'archives.tahun + retention_schedules.retensi_aktif_tahun <= ?',
                [now()->year]
            ));
    }
}
