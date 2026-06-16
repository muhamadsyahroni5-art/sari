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
            'ruang' => fake()->unique()->bothify('Gedung ? Lantai #'),
            'rak' => fake()->bothify('Rak-##'),
            'box' => fake()->bothify('Box-?-###'),
            'map' => fake()->bothify('Map-##'),
            'keterangan' => fake()->optional(0.3)->sentence(),
        ];
    }

    public function minimal(): static
    {
        return $this->state(fn (array $attributes) => [
            'ruang' => fake()->unique()->bothify('Ruang-#####'),
            'rak' => null,
            'box' => null,
            'map' => null,
            'keterangan' => null,
        ]);
    }
}
