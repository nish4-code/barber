<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Services\AvailabilityService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AvailabilityController extends Controller
{
    public function __invoke(Request $request, AvailabilityService $availability): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        $service = Service::query()->active()->findOrFail($validated['service_id']);
        $date = CarbonImmutable::parse($validated['date'])->startOfDay();

        return response()->json([
            'data' => [
                'date' => $date->toDateString(),
                'slots' => $availability->slotsFor($service, $date),
            ],
        ]);
    }
}
