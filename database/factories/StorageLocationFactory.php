<?php

namespace Database\Factories;

use App\Models\StorageLocation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StorageLocation>
 */
class StorageLocationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'kode_boks' => fake()->unique()->bothify('BOKS-###'),
            'ruang' => fake()->unique()->bothify('Gedung ? Lantai #'),
            'rak' => fake()->bothify('Rak-##'),
            'box' => fake()->unique()->bothify('Box-?-###'),
            'jenis_lokasi' => 'active',
            'keterangan' => fake()->optional(0.3)->sentence(),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'jenis_lokasi' => 'inactive',
        ]);
    }

    public function minimal(): static
    {
        return $this->state(fn (array $attributes) => [
            'ruang' => fake()->unique()->bothify('Ruang-#####'),
            'rak' => null,
            'box' => null,
            'keterangan' => null,
        ]);
    }
}
