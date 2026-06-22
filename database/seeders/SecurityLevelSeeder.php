<?php

namespace Database\Seeders;

use App\Models\SecurityLevel;
use Illuminate\Database\Seeder;

class SecurityLevelSeeder extends Seeder
{
    public function run(): void
    {
        $levels = [
            ['kode_keamanan' => 'SK-TB', 'nama_tingkat' => 'Terbuka', 'level' => 1, 'deskripsi' => 'Dapat diakses oleh seluruh pengguna internal'],
            ['kode_keamanan' => 'SK-TTS', 'nama_tingkat' => 'Terbatas', 'level' => 2, 'deskripsi' => 'Hanya dapat diakses oleh unit pengolah terkait'],
            ['kode_keamanan' => 'SK-R', 'nama_tingkat' => 'Rahasia', 'level' => 3, 'deskripsi' => 'Hanya diizinkan bagi pejabat struktural tertentu'],
            ['kode_keamanan' => 'SK-SR', 'nama_tingkat' => 'Sangat Rahasia', 'level' => 4, 'deskripsi' => 'Terbatas pada tingkat pimpinan tertinggi instansi'],
        ];

        foreach ($levels as $level) {
            SecurityLevel::firstOrCreate(
                ['kode_keamanan' => $level['kode_keamanan']],
                $level,
            );
        }
    }
}
