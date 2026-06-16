<?php

namespace Database\Factories;

use App\Models\SecurityLevel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SecurityLevel>
 */
class SecurityLevelFactory extends Factory
{
    public function definition(): array
    {
        return [
            'kode_keamanan' => 'SK-'.fake()->unique()->bothify('???'),
            'nama_tingkat' => fake()->words(2, true),
            'level' => fake()->numberBetween(1, 4),
            'deskripsi' => fake()->optional(0.7)->sentence(),
            'is_active' => fake()->boolean(85),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}
