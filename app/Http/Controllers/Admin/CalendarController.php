<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlockedSlotResource;
use App\Http\Resources\BookingResource;
use App\Http\Resources\BusinessHourResource;
use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\BusinessHour;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $from = CarbonImmutable::parse($validated['from'])->startOfDay();
        $to = CarbonImmutable::parse($validated['to'])->endOfDay();

        $bookings = Booking::query()
            ->with('service')
            ->whereBetween('starts_at', [$from, $to])
            ->orderBy('starts_at')
            ->get();

        $blockedSlots = BlockedSlot::query()
            ->whereDate('date', '>=', $from->toDateString())
            ->whereDate('date', '<=', $to->toDateString())
            ->orderBy('date')
            ->orderBy('starts_at_time')
            ->get();

        $hours = BusinessHour::query()->orderBy('day_of_week')->get();

        return response()->json([
            'data' => [
                'bookings' => BookingResource::collection($bookings)->resolve(),
                'blocked_slots' => BlockedSlotResource::collection($blockedSlots)->resolve(),
                'business_hours' => BusinessHourResource::collection($hours)->resolve(),
            ],
        ]);
    }
}
