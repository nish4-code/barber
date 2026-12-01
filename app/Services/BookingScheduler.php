<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingScheduler
{
    public function __construct(private AvailabilityService $availability) {}

    public function schedule(Service $service, CarbonImmutable $startsAt, array $customer): Booking
    {
        return DB::transaction(function () use ($service, $startsAt, $customer) {
            Booking::query()
                ->blockingSlots()
                ->whereDate('starts_at', $startsAt->toDateString())
                ->lockForUpdate()
                ->get(['id']);

            if (! $this->availability->isSlotAvailable($service, $startsAt)) {
                throw ValidationException::withMessages([
                    'time' => 'Ese horario ya no está disponible. Elige otro.',
                ]);
            }

            return Booking::query()->create([
                'service_id' => $service->id,
                'customer_name' => $customer['customer_name'],
                'customer_phone' => $customer['customer_phone'],
                'customer_email' => $customer['customer_email'] ?? null,
                'notes' => $customer['notes'] ?? null,
                'starts_at' => $startsAt,
                'ends_at' => $startsAt->addMinutes($service->duration_minutes),
                'status' => BookingStatus::Pending,
            ]);
        });
    }
}
