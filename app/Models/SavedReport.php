<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SavedReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'format',
        'title',
        'parameters',
        'filename',
        'file_path',
        'file_size',
        'downloaded_count',
    ];

    protected function casts(): array
    {
        return [
            'parameters' => 'json',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
