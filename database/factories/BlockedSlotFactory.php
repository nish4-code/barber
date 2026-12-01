<?php

namespace Database\Factories;

use App\Models\BlockedSlot;
use Illuminate\Database\Eloquent\Factories\Factory;

class BlockedSlotFactory extends Factory
{
    protected $model = BlockedSlot::class;

    public function definition(): array
    {
        return [
            'date' => now()->addDays(fake()->numberBetween(1, 20))->toDateString(),
            'is_full_day' => true,
            'starts_at_time' => null,
            'ends_at_time' => null,
            'reason' => 'Feriado',
        ];
    }
}
