<?php

namespace Database\Factories;

use App\Models\ArchiveTag;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ArchiveTag>
 */
class ArchiveTagFactory extends Factory
{
    public function definition(): array
    {
        $nama = fake()->unique()->words(2, true);

        return [
            'nama_tag' => $nama,
            'slug' => Str::slug($nama),
        ];
    }
}
