<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBlockedSlot;
use App\Http\Resources\BlockedSlotResource;
use App\Models\BlockedSlot;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class BlockedSlotController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $slots = BlockedSlot::query()
            ->whereDate('date', '>=', today()->subDays(7))
            ->orderBy('date')
            ->orderBy('starts_at_time')
            ->get();

        return BlockedSlotResource::collection($slots);
    }

    public function store(StoreBlockedSlot $request): BlockedSlotResource
    {
        $validated = $request->validated();
        $isFullDay = (bool) $validated['is_full_day'];

        $slot = BlockedSlot::query()->create([
            'date' => $validated['date'],
            'is_full_day' => $isFullDay,
            'starts_at_time' => $isFullDay ? null : $validated['starts_at_time'],
            'ends_at_time' => $isFullDay ? null : $validated['ends_at_time'],
            'reason' => $validated['reason'],
        ]);

        return new BlockedSlotResource($slot);
    }

    public function destroy(BlockedSlot $blockedSlot): Response
    {
        $blockedSlot->delete();

        return response()->noContent();
    }
}
