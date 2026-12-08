<?php

namespace App\Http\Controllers\Platform;

use App\Enums\AnnouncementLevel;
use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AnnouncementController extends Controller
{
    public function index(): JsonResponse
    {
        $announcements = Announcement::query()
            ->with('tenant:id,name,slug')
            ->withCount('reads')
            ->orderByDesc('published_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'data' => $announcements->map(fn (Announcement $announcement): array => $this->present($announcement)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string', 'max:2000'],
            'level' => ['required', Rule::enum(AnnouncementLevel::class)],
            'tenant_id' => ['nullable', 'string', 'exists:tenants,id'],
            'published_at' => ['nullable', 'date'],
        ]);

        $announcement = Announcement::query()->create([
            'tenant_id' => $validated['tenant_id'] ?? null,
            'created_by' => $request->user()?->id,
            'title' => $validated['title'],
            'body' => $validated['body'],
            'level' => $validated['level'],
            'published_at' => $validated['published_at'] ?? now(),
        ]);

        $announcement->load('tenant:id,name,slug');

        return response()->json(['data' => $this->present($announcement)], 201);
    }

    public function destroy(Announcement $announcement): JsonResponse
    {
        $announcement->delete();

        return response()->json(['message' => 'Comunicado eliminado.']);
    }

    private function present(Announcement $announcement): array
    {
        return [
            'id' => $announcement->id,
            'title' => $announcement->title,
            'body' => $announcement->body,
            'level' => $announcement->level->value,
            'level_label' => $announcement->level->label(),
            'audience' => $announcement->tenant_id === null ? 'all' : 'tenant',
            'tenant' => $announcement->tenant ? [
                'id' => $announcement->tenant->id,
                'name' => $announcement->tenant->name,
                'slug' => $announcement->tenant->slug,
            ] : null,
            'reads_count' => $announcement->reads_count ?? 0,
            'published_at' => $announcement->published_at?->toIso8601String(),
            'created_at' => $announcement->created_at?->toIso8601String(),
        ];
    }
}
