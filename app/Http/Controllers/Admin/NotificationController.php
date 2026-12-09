<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Models\Announcement;
use App\Models\Booking;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();

        $pendingCount = Booking::query()
            ->where('status', BookingStatus::Pending->value)
            ->count();

        $latestId = Booking::query()->max('id') ?? '';

        $items = Booking::query()
            ->with('service')
            ->whereIn('status', [BookingStatus::Pending->value, BookingStatus::Confirmed->value])
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $announcements = Announcement::query()
            ->visibleTo($user->tenant_id)
            ->published()
            ->withExists(['reads as is_read' => fn (Builder $query): Builder => $query->where('user_id', $user->id)])
            ->orderByDesc('published_at')
            ->limit(10)
            ->get()
            ->map(fn (Announcement $announcement): array => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'body' => $announcement->body,
                'level' => $announcement->level->value,
                'level_label' => $announcement->level->label(),
                'published_at' => $announcement->published_at?->toIso8601String(),
                'is_read' => (bool) $announcement->is_read,
            ]);

        return response()->json([
            'data' => [
                'pending_count' => $pendingCount,
                'latest_id' => $latestId,
                'items' => BookingResource::collection($items)->resolve(),
                'announcements' => $announcements,
                'unread_announcements_count' => $announcements->where('is_read', false)->count(),
            ],
        ]);
    }
}
