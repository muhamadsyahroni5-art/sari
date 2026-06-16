<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class IncomingLetterFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'incoming_letter_id',
        'nama_file',
        'file_path',
        'mime_type',
        'file_size',
        'original_name',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
        ];
    }

    public function incomingLetter()
    {
        return $this->belongsTo(IncomingLetter::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
