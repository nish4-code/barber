<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\AnnouncementRead;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnouncementReadController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids' => ['nullable', 'array'],
            'ids.*' => ['string', 'exists:announcements,id'],
        ]);

        $user = $request->user();

        $query = Announcement::query()
            ->visibleTo($user->tenant_id)
            ->published();

        if (! empty($validated['ids'])) {
            $query->whereIn('id', $validated['ids']);
        }

        foreach ($query->pluck('id') as $announcementId) {
            AnnouncementRead::query()->updateOrCreate(
                [
                    'announcement_id' => $announcementId,
                    'user_id' => $user->id,
                ],
                ['read_at' => now()],
            );
        }

        $unreadCount = Announcement::query()
            ->visibleTo($user->tenant_id)
            ->published()
            ->whereDoesntHave('reads', fn (Builder $query): Builder => $query->where('user_id', $user->id))
            ->count();

        return response()->json([
            'data' => ['unread_count' => $unreadCount],
        ]);
    }
}
