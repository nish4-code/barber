<?php

namespace Database\Seeders;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class DemoBookingSeeder extends Seeder
{
    public function run(): void
    {
        $services = Service::query()->active()->get();

        if ($services->isEmpty()) {
            return;
        }

        $customers = collect([
            ['Marco Ruiz', '+34 611 200 301'], ['Andrés Gil', '+34 622 311 402'], ['Luis Navarro', '+34 633 422 503'],
            ['Daniel Ortega', '+34 644 533 604'], ['Pablo Serrano', '+34 655 644 705'], ['Javier Molina', '+34 666 755 806'],
            ['Sergio Castro', '+34 677 866 907'], ['Álvaro Prieto', '+34 688 977 108'], ['Hugo Vidal', '+34 699 088 209'],
            ['Iván Romero', '+34 610 199 310'], ['Mario Delgado', '+34 621 210 411'], ['Raúl Ibáñez', '+34 632 321 512'],
        ]);

        $weights = [10, 11, 12, 13, 16, 17, 18, 19];
        $today = CarbonImmutable::today();

        foreach (range(-60, 7) as $offset) {
            $date = $today->addDays($offset);

            if (in_array($date->dayOfWeek, [0, 1], true)) {
                continue;
            }

            $perDay = $date->dayOfWeek >= 5 ? random_int(3, 6) : random_int(1, 4);

            for ($index = 0; $index < $perDay; $index++) {
                $service = $services->random();
                [$name, $phone] = $customers->random();
                $startsAt = $date->setTime($weights[array_rand($weights)], [0, 30][array_rand([0, 30])]);

                Booking::query()->create([
                    'service_id' => $service->id,
                    'customer_name' => $name,
                    'customer_phone' => $phone,
                    'customer_email' => null,
                    'starts_at' => $startsAt,
                    'ends_at' => $startsAt->addMinutes($service->duration_minutes),
                    'status' => $this->statusFor($offset),
                ]);
            }
        }
    }

    private function statusFor(int $offset): BookingStatus
    {
        $roll = random_int(1, 100);

        if ($offset < 0) {
            return match (true) {
                $roll <= 78 => BookingStatus::Completed,
                $roll <= 90 => BookingStatus::Cancelled,
                default => BookingStatus::Confirmed,
            };
        }

        return $roll <= 60 ? BookingStatus::Confirmed : BookingStatus::Pending;
    }
}
