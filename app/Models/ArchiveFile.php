<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ArchiveFile extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'archive_id',
        'nama_file',
        'file_path',
        'mime_type',
        'file_size',
        'file_hash',
        'original_name',
        'disk',
        'is_primary',
        'urutan',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'is_primary' => 'boolean',
            'urutan' => 'integer',
        ];
    }

    public function archive()
    {
        return $this->belongsTo(Archive::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function versions()
    {
        return $this->hasMany(ArchiveVersion::class);
    }
}
