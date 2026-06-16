<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ArchiveTag extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama_tag',
        'slug',
    ];

    protected static function booted(): void
    {
        static::creating(function (ArchiveTag $tag) {
            if (empty($tag->slug)) {
                $tag->slug = Str::slug($tag->nama_tag);
            }
        });
    }

    public function archives()
    {
        return $this->belongsToMany(Archive::class, 'archive_tag_relations', 'archive_tag_id', 'archive_id');
    }
}
