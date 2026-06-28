<?php

namespace Database\Factories;

use App\Models\SavedReport;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SavedReport>
 */
class SavedReportFactory extends Factory
{
    protected $model = SavedReport::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => fake()->randomElement(['archives', 'digitizations', 'borrowings']),
            'format' => fake()->randomElement(['pdf', 'excel']),
            'title' => fake()->sentence(3),
            'parameters' => ['filter' => 'all'],
            'filename' => fake()->slug().'.pdf',
            'file_path' => 'reports/'.fake()->uuid().'.pdf',
            'file_size' => fake()->numberBetween(1000, 5000000),
            'downloaded_count' => fake()->numberBetween(0, 50),
        ];
    }
}
