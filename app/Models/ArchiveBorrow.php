<?php

namespace App\Models;

use App\Enums\BorrowStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveBorrow extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'archive_id',
        'peminjam_id',
        'disetujui_by',
        'status',
        'alasan_peminjaman',
        'tanggal_pinjam',
        'tanggal_kembali',
        'batas_waktu',
        'catatan_persetujuan',
        'nama_peminjam',
        'nip_peminjam',
        'unit_peminjam',
        'telepon_peminjam',
        'bukti_peminjaman',
    ];

    protected function casts(): array
    {
        return [
            'status' => BorrowStatus::class,
            'tanggal_pinjam' => 'date',
            'tanggal_kembali' => 'date',
            'batas_waktu' => 'date',
        ];
    }

    public function archive(): BelongsTo
    {
        return $this->belongsTo(Archive::class);
    }

    public function peminjam(): BelongsTo
    {
        return $this->belongsTo(User::class, 'peminjam_id');
    }

    public function penyetuju(): BelongsTo
    {
        return $this->belongsTo(User::class, 'disetujui_by');
    }

    public function histories(): HasMany
    {
        return $this->hasMany(ArchiveBorrowHistory::class);
    }

    public function scopePending($query)
    {
        return $query->where('status', BorrowStatus::Requested);
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', [BorrowStatus::Approved, BorrowStatus::Borrowed]);
    }

    public function scopeOverdue($query)
    {
        return $query->where('status', BorrowStatus::Borrowed)
            ->whereDate('batas_waktu', '<', today());
    }

    public function scopeReturned($query)
    {
        return $query->where('status', BorrowStatus::Returned);
    }

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function isOverdue(): bool
    {
        return $this->status === BorrowStatus::Borrowed
            && $this->batas_waktu?->isPast();
    }

    public function durasiPinjam(): ?int
    {
        if (! $this->tanggal_pinjam || ! $this->batas_waktu) {
            return null;
        }

        return $this->tanggal_pinjam->diffInDays($this->batas_waktu);
    }

    public function isTerlambatKembali(): bool
    {
        return $this->status === BorrowStatus::Returned
            && $this->tanggal_kembali
            && $this->batas_waktu
            && $this->tanggal_kembali->gt($this->batas_waktu);
    }

    public function recordHistory(BorrowStatus $from, BorrowStatus $to, ?string $keterangan = null): ArchiveBorrowHistory
    {
        return $this->histories()->create([
            'status_dari' => $from->value,
            'status_ke' => $to->value,
            'user_id' => auth()->id(),
            'keterangan' => $keterangan,
        ]);
    }
}
