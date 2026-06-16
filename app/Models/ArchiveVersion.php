<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ArchiveVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'archive_file_id',
        'versi',
        'file_path',
        'file_hash',
        'file_size',
        'catatan_perubahan',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'versi' => 'integer',
            'file_size' => 'integer',
        ];
    }

    public function archiveFile()
    {
        return $this->belongsTo(ArchiveFile::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
