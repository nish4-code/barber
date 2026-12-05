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
    public function __construct(
        private AvailabilityService $availability,
        private CustomerLoyaltyService $loyalty,
    ) {}

    public function schedule(Service $service, CarbonImmutable $startsAt, array $customerData): Booking
    {
        return DB::transaction(function () use ($service, $startsAt, $customerData) {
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

            $customer = $this->loyalty->findOrCreateFromBooking(
                $customerData['customer_name'],
                $customerData['customer_phone'],
                $customerData['customer_email'] ?? null,
            );

            $evaluation = $this->loyalty->evaluateByPhone($customerData['customer_phone']);
            $pricing = $this->loyalty->calculatePricing(
                (float) $service->price,
                $evaluation['qualifies_for_discount'] ? $evaluation['discount_percent'] : 0,
                $evaluation['reason'],
            );

            return Booking::query()->create([
                'service_id' => $service->id,
                'customer_id' => $customer->id,
                'customer_name' => $customerData['customer_name'],
                'customer_phone' => $customerData['customer_phone'],
                'customer_email' => $customerData['customer_email'] ?? null,
                'notes' => $customerData['notes'] ?? null,
                'starts_at' => $startsAt,
                'ends_at' => $startsAt->addMinutes($service->duration_minutes),
                'status' => BookingStatus::Pending,
                ...$pricing,
            ]);
        });
    }
}
