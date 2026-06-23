<?php

namespace App\Models;

use App\Enums\GuardedArchiveCategory;
use App\Enums\GuardedArchiveStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class GuardedArchive extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'archive_id',
        'kategori',
        'nomor_register',
        'status',
        'dasar_penetapan',
        'unit_pengolah',
        'keterangan',
        'tgl_identifikasi',
        'tgl_pemberkasan',
        'tgl_pelaporan',
        'dokumen_pelaporan',
        'tgl_penyerahan',
        'nomor_ba_penyerahan',
        'file_ba_penyerahan',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'kategori' => GuardedArchiveCategory::class,
            'status' => GuardedArchiveStatus::class,
            'dokumen_pelaporan' => 'array',
            'tgl_identifikasi' => 'date',
            'tgl_pemberkasan' => 'date',
            'tgl_pelaporan' => 'date',
            'tgl_penyerahan' => 'date',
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

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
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
