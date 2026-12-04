<?php

namespace Database\Factories;

use App\Models\PortfolioItem;
use Illuminate\Database\Eloquent\Factories\Factory;

class PortfolioItemFactory extends Factory
{
    protected $model = PortfolioItem::class;

    public function definition(): array
    {
        return [
            'title' => fake()->words(2, true),
            'category' => fake()->randomElement(['Color', 'Peinado', 'Fade', 'Barba']),
            'image_path' => '/images/salon-work-1.jpg',
            'is_active' => true,
            'sort_order' => fake()->numberBetween(1, 10),
        ];
    }
}
