<?php

namespace App\Services;

use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\BusinessHour;
use App\Models\Service;
use App\Models\ShopSetting;
use Carbon\CarbonImmutable;

class AvailabilityService
{
    public function slotsFor(Service $service, CarbonImmutable $date): array
    {
        $businessHour = BusinessHour::query()->where('day_of_week', $date->dayOfWeek)->first();

        if ($businessHour === null || $businessHour->is_closed || $businessHour->opens_at === null || $businessHour->closes_at === null) {
            return [];
        }

        $blockedSlots = BlockedSlot::query()
            ->whereDate('date', $date->toDateString())
            ->get();

        if ($blockedSlots->contains(fn (BlockedSlot $slot) => $slot->is_full_day)) {
            return [];
        }

        $intervalMinutes = max(5, ShopSetting::current()->slot_interval_minutes);
        $opensAt = $this->combine($date, $businessHour->opens_at);
        $closesAt = $this->combine($date, $businessHour->closes_at);
        $now = CarbonImmutable::now();

        $occupied = Booking::query()
            ->blockingSlots()
            ->overlapping($opensAt, $closesAt)
            ->get(['starts_at', 'ends_at']);

        $blockedWindows = $blockedSlots
            ->filter(fn (BlockedSlot $slot) => $slot->starts_at_time !== null && $slot->ends_at_time !== null)
            ->map(fn (BlockedSlot $slot) => [
                'starts_at' => $this->combine($date, $slot->starts_at_time),
                'ends_at' => $this->combine($date, $slot->ends_at_time),
            ]);

        $slots = [];
        $cursor = $opensAt;

        while ($cursor->addMinutes($service->duration_minutes)->lessThanOrEqualTo($closesAt)) {
            $slotEnd = $cursor->addMinutes($service->duration_minutes);
            $isFuture = $cursor->greaterThan($now);
            $isFreeOfBookings = $occupied->every(
                fn (Booking $booking) => ! ($booking->starts_at->lt($slotEnd) && $booking->ends_at->gt($cursor)),
            );
            $isFreeOfBlocks = $blockedWindows->every(
                fn (array $window) => ! ($window['starts_at']->lt($slotEnd) && $window['ends_at']->gt($cursor)),
            );

            if ($isFuture && $isFreeOfBookings && $isFreeOfBlocks) {
                $slots[] = $cursor->format('H:i');
            }

            $cursor = $cursor->addMinutes($intervalMinutes);
        }

        return $slots;
    }

    public function isSlotAvailable(Service $service, CarbonImmutable $startsAt): bool
    {
        return in_array($startsAt->format('H:i'), $this->slotsFor($service, $startsAt->startOfDay()), true);
    }

    private function combine(CarbonImmutable $date, string $time): CarbonImmutable
    {
        return $date->setTimeFromTimeString($time);
    }
}
