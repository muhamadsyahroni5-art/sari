<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AgendaCounter extends Model
{
    protected $fillable = ['jenis', 'tahun', 'counter'];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'counter' => 'integer',
        ];
    }
}
