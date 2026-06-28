<?php

namespace Database\Factories;

use App\Models\ReportSchedule;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReportSchedule>
 */
class ReportScheduleFactory extends Factory
{
    protected $model = ReportSchedule::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'report_type' => fake()->randomElement(['archives', 'digitizations', 'disposals', 'borrowings', 'incoming-letters', 'outgoing-letters']),
            'format' => fake()->randomElement(['pdf', 'excel']),
            'frequency' => fake()->randomElement(['daily', 'weekly', 'monthly']),
            'parameters' => null,
            'next_run_at' => now()->addDay(),
            'last_run_at' => null,
            'is_active' => true,
        ];
    }
}
