<?php

namespace Database\Factories;

use App\Models\NavLink;
use Illuminate\Database\Eloquent\Factories\Factory;

class NavLinkFactory extends Factory
{
    protected $model = NavLink::class;

    public function definition(): array
    {
        return [
            'label' => fake()->word(),
            'href' => '#'.fake()->slug(1),
            'is_active' => true,
            'sort_order' => fake()->numberBetween(0, 10),
        ];
    }
}
