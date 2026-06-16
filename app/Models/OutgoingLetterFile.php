<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OutgoingLetterFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'outgoing_letter_id',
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

    public function outgoingLetter()
    {
        return $this->belongsTo(OutgoingLetter::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
