<?php

namespace Database\Factories;

use App\Enums\AnnouncementLevel;
use App\Models\Announcement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Announcement>
 */
class AnnouncementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'tenant_id' => null,
            'created_by' => null,
            'title' => fake()->sentence(4),
            'body' => fake()->paragraph(),
            'level' => fake()->randomElement(AnnouncementLevel::cases()),
            'published_at' => now(),
        ];
    }

    public function forTenant(string $tenantId): static
    {
        return $this->state(fn (): array => ['tenant_id' => $tenantId]);
    }

    public function draft(): static
    {
        return $this->state(fn (): array => ['published_at' => null]);
    }
}
