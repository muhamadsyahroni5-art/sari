<?php

namespace Database\Factories;

use App\Enums\RetentionFinalAction;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RetentionSchedule>
 */
class RetentionScheduleFactory extends Factory
{
    public function definition(): array
    {
        $classification = ArchiveClassification::factory()->create();

        return [
            'classification_id' => $classification->id,
            'kode_klasifikasi' => $classification->kode_klasifikasi,
            'jenis_arsip' => fake()->words(3, true),
            'retensi_aktif_tahun' => fake()->numberBetween(1, 5),
            'retensi_inaktif_tahun' => fake()->numberBetween(1, 10),
            'nasib_akhir' => fake()->randomElement(RetentionFinalAction::cases())->value,
            'dasar_pertimbangan' => fake()->optional(0.7)->sentence(),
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
