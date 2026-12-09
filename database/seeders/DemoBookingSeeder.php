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
            ['Camila Torres', '+51 981 200 301'], ['Valeria Mendoza', '+51 982 311 402'], ['Sofía Rojas', '+51 983 422 503'],
            ['Lucía Vargas', '+51 984 533 604'], ['Martina Chávez', '+51 985 644 705'], ['Antonella Díaz', '+51 986 755 806'],
            ['Isabella Paredes', '+51 987 866 907'], ['Renata Flores', '+51 988 977 108'], ['Paula Castillo', '+51 989 088 209'],
            ['Gabriela Ríos', '+51 990 199 310'], ['Fernanda Morales', '+51 991 210 411'], ['Daniela Quispe', '+51 992 321 512'],
        ]);

        $weights = [10, 11, 12, 13, 15, 16, 17, 18];
        $today = CarbonImmutable::today();

        foreach (range(-60, 7) as $offset) {
            $date = $today->addDays($offset);

            if (in_array($date->dayOfWeek, [0, 1], true)) {
                continue;
            }

            $perDay = $date->dayOfWeek >= 5 ? random_int(3, 5) : random_int(1, 3);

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
