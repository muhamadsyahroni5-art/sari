<?php

namespace Database\Factories;

use App\Models\ArchiveClassification;
use Illuminate\Database\Eloquent\Factories\Factory;

class ArchiveClassificationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'kode_klasifikasi' => 'KF-'.fake()->unique()->bothify('####'),
            'nama_klasifikasi' => fake()->words(3, true),
            'uraian' => fake()->optional(0.7)->sentence(),
            'is_active' => fake()->boolean(85),
            'level' => 1,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    public function childOf(ArchiveClassification $parent): static
    {
        return $this->state(fn (array $attributes) => [
            'parent_id' => $parent->id,
            'level' => ($parent->level ?? 1) + 1,
            'kode_klasifikasi' => $parent->kode_klasifikasi.'.'.fake()->unique()->numerify('#'),
        ]);
    }
}
