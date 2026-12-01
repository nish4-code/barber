<?php

namespace Database\Factories;

use App\Models\AmbiencePoint;
use Illuminate\Database\Eloquent\Factories\Factory;

class AmbiencePointFactory extends Factory
{
    protected $model = AmbiencePoint::class;

    public function definition(): array
    {
        return [
            'title' => fake()->words(2, true),
            'subtitle' => fake()->sentence(4),
            'sort_order' => fake()->numberBetween(0, 10),
        ];
    }
}
