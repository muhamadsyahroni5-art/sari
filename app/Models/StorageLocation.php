<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class StorageLocation extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'kode_boks',
        'ruang',
        'rak',
        'box',
        'jenis_lokasi',
        'keterangan',
    ];

    protected $appends = ['display_name'];

    protected static function booted(): void
    {
        static::deleting(function (StorageLocation $location) {
            if ($location->isForceDeleting()) {
                return;
            }

            // Soft-deleted rows still occupy unique indexes, so free the code and box for reuse.
            $suffix = '-dihapus-'.$location->id;
            $location->kode_boks = mb_substr($location->kode_boks ?: 'BOKS', 0, 50 - strlen($suffix)).$suffix;
            $location->box = mb_substr($location->box ?: 'Boks', 0, 100 - strlen($suffix)).$suffix;
            $location->saveQuietly();
        });
    }

    public function archives()
    {
        return $this->hasMany(Archive::class);
    }

    public function berkas()
    {
        return $this->hasMany(ArchiveBerkas::class);
    }

    public function transfers()
    {
        return $this->hasMany(ArchiveTransfer::class, 'tujuan_storage_location_id');
    }

    public function getDisplayNameAttribute(): string
    {
        return collect([$this->ruang, $this->rak, $this->box])->filter()->implode(' / ');
    }
}
