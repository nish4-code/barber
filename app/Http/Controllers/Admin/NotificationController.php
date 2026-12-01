<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $pendingCount = Booking::query()
            ->where('status', BookingStatus::Pending->value)
            ->count();

        $latestId = (int) (Booking::query()->max('id') ?? 0);

        $items = Booking::query()
            ->with('service')
            ->whereIn('status', [BookingStatus::Pending->value, BookingStatus::Confirmed->value])
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        return response()->json([
            'data' => [
                'pending_count' => $pendingCount,
                'latest_id' => $latestId,
                'items' => BookingResource::collection($items)->resolve(),
            ],
        ]);
    }
}
