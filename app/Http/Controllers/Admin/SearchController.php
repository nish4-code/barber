<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\ServiceResource;
use App\Models\Booking;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
        ]);

        $query = trim((string) ($validated['q'] ?? ''));

        if ($query === '') {
            return response()->json([
                'data' => [
                    'bookings' => [],
                    'services' => [],
                ],
            ]);
        }

        $pattern = '%'.$query.'%';

        $bookings = Booking::query()
            ->with('service')
            ->where(function ($builder) use ($pattern) {
                $builder
                    ->where('customer_name', 'like', $pattern)
                    ->orWhere('customer_phone', 'like', $pattern)
                    ->orWhere('customer_email', 'like', $pattern)
                    ->orWhereHas('service', fn ($serviceQuery) => $serviceQuery->where('name', 'like', $pattern));
            })
            ->orderByDesc('starts_at')
            ->limit(5)
            ->get();

        $services = Service::query()
            ->where(function ($builder) use ($pattern) {
                $builder
                    ->where('name', 'like', $pattern)
                    ->orWhere('detail', 'like', $pattern);
            })
            ->ordered()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'bookings' => BookingResource::collection($bookings)->resolve(),
                'services' => ServiceResource::collection($services)->resolve(),
            ],
        ]);
    }
}
