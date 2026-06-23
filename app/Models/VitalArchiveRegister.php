<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class VitalArchiveRegister extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'archive_id',
        'nomor_register',
        'nomor_urut',
        'jenis_item_series',
        'media_simpan',
        'volume',
        'kurun_waktu_awal',
        'kurun_waktu_akhir',
        'jangka_simpan',
        'unit_pengolah',
        'status_hukum',
        'sarana_simpan',
        'metode_pelindungan',
        'catatan',
        'lokasi_fisik_register',
        'is_duplikasi',
        'is_dispersal',
        'is_digitalisasi',
        'tingkat_keamanan_tambahan',
        'prioritas_recovery',
        'rencana_penyelamatan',
        'tgl_evaluasi_terakhir',
        'tgl_evaluasi_berikutnya',
        'verified_by',
        'verified_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'metode_pelindungan' => 'array',
            'kurun_waktu_awal' => 'integer',
            'kurun_waktu_akhir' => 'integer',
            'nomor_urut' => 'integer',
            'is_duplikasi' => 'boolean',
            'is_dispersal' => 'boolean',
            'is_digitalisasi' => 'boolean',
            'verified_at' => 'datetime',
            'tgl_evaluasi_terakhir' => 'date',
            'tgl_evaluasi_berikutnya' => 'date',
        ];
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'unit_pengolah', 'kode_unit');
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function editRequests()
    {
        return $this->hasMany(VitalArchiveEditRequest::class, 'vital_archive_register_id');
    }

    public function scopeVisibleForUser(Builder $query, ?User $user = null): Builder
    {
        $user = $user ?? auth()->user();

        if ($user && ! $user->can('archives.view_all')) {
            $query->where('unit_pengolah', $user->kode_unit);
        }

        return $query;
    }
}
