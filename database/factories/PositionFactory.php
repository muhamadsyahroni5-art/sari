<?php

namespace Database\Factories;

use App\Models\Position;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Position>
 */
class PositionFactory extends Factory
{
    protected static ?string $lastKode = null;

    public function definition(): array
    {
        $unit = Unit::where('status', 'aktif')->inRandomOrder()->first();

        return [
            'kode_jabatan' => $this->generateKode(),
            'nama_jabatan' => fake()->jobTitle(),
            'kode_unit' => $unit?->kode_unit ?? 'UK-001',
            'level' => fake()->randomElement(['staff', 'staff_ahli', 'wakil', 'kepala']),
            'deskripsi' => fake()->optional()->sentence(),
        ];
    }

    private function generateKode(): string
    {
        $prefix = 'J-';
        $number = self::$lastKode ? ((int) substr(self::$lastKode, 2)) + 1 : 1;
        self::$lastKode = $prefix.str_pad((string) $number, 3, '0', STR_PAD_LEFT);

        return self::$lastKode;
    }
}
