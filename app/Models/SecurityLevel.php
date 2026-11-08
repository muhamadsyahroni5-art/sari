<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SecurityLevel extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'kode_keamanan',
        'nama_tingkat',
        'level',
        'deskripsi',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function archives()
    {
        return $this->hasMany(Archive::class);
    }

    /**
     * ID tingkat keamanan dari nilai tingkat_keamanan surat.
     */
    public static function idForLetter(?string $tingkatKeamanan): ?int
    {
        $kode = match ($tingkatKeamanan) {
            'terbatas' => 'SK-TTS',
            'rahasia' => 'SK-R',
            'sangat_rahasia' => 'SK-SR',
            default => 'SK-TB',
        };

        return static::where('kode_keamanan', $kode)->value('id');
    }
}
