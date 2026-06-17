<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReportTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'report_type',
        'parameters',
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
