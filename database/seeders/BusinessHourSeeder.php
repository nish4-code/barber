<?php

namespace Database\Seeders;

use App\Models\BusinessHour;
use Illuminate\Database\Seeder;

class BusinessHourSeeder extends Seeder
{
    public function run(): void
    {
        $closedDays = [0, 1];

        foreach (range(0, 6) as $dayOfWeek) {
            $isClosed = in_array($dayOfWeek, $closedDays, true);

            BusinessHour::query()->updateOrCreate(
                ['day_of_week' => $dayOfWeek],
                [
                    'opens_at' => $isClosed ? null : '10:00:00',
                    'closes_at' => $isClosed ? null : '20:00:00',
                    'is_closed' => $isClosed,
                ],
            );
        }
    }
}
