<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBooking;
use App\Http\Resources\BookingResource;
use App\Models\Service;
use App\Services\BookingScheduler;
use Carbon\CarbonImmutable;

class BookingController extends Controller
{
    public function store(StoreBooking $request, BookingScheduler $scheduler): BookingResource
    {
        $validated = $request->validated();

        $service = Service::query()->active()->findOrFail($validated['service_id']);
        $startsAt = CarbonImmutable::parse($validated['date'].' '.$validated['time']);

        $booking = $scheduler->schedule($service, $startsAt, $validated);

        return new BookingResource($booking->load('service'));
    }
}
