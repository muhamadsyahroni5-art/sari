<?php

namespace Database\Factories;

use App\Models\ReportTemplate;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReportTemplate>
 */
class ReportTemplateFactory extends Factory
{
    protected $model = ReportTemplate::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->words(3, true),
            'report_type' => fake()->randomElement(['archives', 'digitizations', 'disposals', 'borrowings', 'incoming-letters', 'outgoing-letters']),
            'parameters' => null,
        ];
    }
}
