<?php

namespace App\Models;

use App\Enums\TransferStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveTransfer extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nomor_berita_acara',
        'kode_unit',
        'status',
        'tujuan_storage_location_id',
        'catatan',
        'tanggal_pindah',
        'created_by',
        'verified_by',
        'verified_at',
        'approved_by',
        'approved_at',
        'completed_by',
        'completed_at',
    ];

    protected $appends = ['jumlah_arsip'];

    protected function casts(): array
    {
        return [
            'status' => TransferStatus::class,
            'tanggal_pindah' => 'date',
            'verified_at' => 'datetime',
            'approved_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function archives()
    {
        return $this->belongsToMany(Archive::class, 'archive_transfer_items')->withTimestamps();
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'kode_unit', 'kode_unit');
    }

    public function destination()
    {
        return $this->belongsTo(StorageLocation::class, 'tujuan_storage_location_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function completer()
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    public function getJumlahArsipAttribute(): int
    {
        return $this->archives_count ?? $this->archives()->count();
    }

    public static function generateNomor(): string
    {
        $sequence = static::withTrashed()->whereDate('created_at', today())->count() + 1;

        return 'BA-PINDAH-'.now()->format('Ymd').'-'.str_pad((string) $sequence, 3, '0', STR_PAD_LEFT);
    }

    public function scopeVisibleForUser(Builder $query, ?User $user = null): Builder
    {
        $user = $user ?? auth()->user();

        if ($user && ! $user->can('archives.view_all')) {
            $query->where('kode_unit', $user->kode_unit);
        }

        return $query;
    }
}
