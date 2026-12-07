<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveBerkas extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'archive_berkas';

    protected $fillable = [
        'nomor_berkas',
        'nomor_urut',
        'kode_klasifikasi',
        'nama_berkas',
        'tahun',
        'retention_schedule_id',
        'kode_unit',
        'security_level_id',
        'storage_location_id',
        'nomor_map',
        'kategori_arsip',
        'status',
        'keterangan',
        'created_by',
    ];

    protected $appends = ['jumlah_item', 'akhir_retensi_aktif'];

    protected static function booted(): void
    {
        static::updated(function (ArchiveBerkas $berkas) {
            // Status berkas adalah sumber siklus hidup seluruh isinya, kecuali arsip yang sudah final.
            if ($berkas->wasChanged('status')) {
                $berkas->items()
                    ->whereIn('status', ['draft', 'active', 'inactive'])
                    ->update(['status' => $berkas->status]);
            }

            if (! $berkas->wasChanged('storage_location_id')) {
                return;
            }

            $berkas->items()
                ->whereIn('status', ['draft', 'active', 'inactive'])
                ->get()
                ->each(fn (Archive $item) => $item->update(['storage_location_id' => $berkas->storage_location_id]));
        });
    }

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'nomor_urut' => 'integer',
        ];
    }

    public function items()
    {
        return $this->hasMany(Archive::class, 'berkas_id')->orderBy('nomor_item');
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

    public function storageLocation()
    {
        return $this->belongsTo(StorageLocation::class)->withTrashed();
    }

    public function retentionSchedule()
    {
        return $this->belongsTo(RetentionSchedule::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getJumlahItemAttribute(): int
    {
        return $this->items_count ?? $this->items()->count();
    }

    public function getAkhirRetensiAktifAttribute(): ?int
    {
        if (! $this->retentionSchedule) {
            return null;
        }

        return $this->tahun + $this->retentionSchedule->retensi_aktif_tahun;
    }

    /**
     * @return array{nomor_urut: int, nomor_berkas: string}
     */
    public static function generateNomor(string $kodeKlasifikasi, int $tahun): array
    {
        $nomorUrut = (int) static::where('kode_klasifikasi', $kodeKlasifikasi)
            ->where('tahun', $tahun)
            ->withTrashed()
            ->max('nomor_urut') + 1;

        return [
            'nomor_urut' => $nomorUrut,
            'nomor_berkas' => 'B/'.$kodeKlasifikasi.'/'.$tahun.'/'.str_pad($nomorUrut, 3, '0', STR_PAD_LEFT),
        ];
    }

    public function scopeVisibleForUser(Builder $query, ?User $user = null): Builder
    {
        $user = $user ?? auth()->user();

        if ($user && ! $user->can('archives.view_all')) {
            $query->where('kode_unit', $user->kode_unit);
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

    public function scopeSearch(Builder $query, ?string $search): Builder
    {
        if (! $search) {
            return $query;
        }

        return $query->where(function ($q) use ($search) {
            $q->where('nomor_berkas', 'like', "%{$search}%")
                ->orWhere('nama_berkas', 'like', "%{$search}%")
                ->orWhere('keterangan', 'like', "%{$search}%")
                ->orWhereHas('classification', fn ($cq) => $cq->where('nama_klasifikasi', 'like', "%{$search}%"))
                ->orWhereHas('unit', fn ($uq) => $uq->where('nama_unit', 'like', "%{$search}%"));
        });
    }
}
