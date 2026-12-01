<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePassword;
use App\Http\Requests\Admin\UpdateProfile;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ProfileController extends Controller
{
    public function update(UpdateProfile $request): JsonResponse
    {
        $user = $request->user();
        $user->update($request->validated());

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role_title' => $user->role_title,
                'bio' => $user->bio,
                'avatar_path' => $user->avatar_path,
                'created_at' => $user->created_at?->toIso8601String(),
            ],
        ]);
    }

    public function updatePassword(UpdatePassword $request): Response
    {
        $request->user()->update([
            'password' => $request->validated('password'),
        ]);

        return response()->noContent();
    }

    public function sessions(Request $request): JsonResponse
    {
        $currentId = $request->session()->getId();

        $sessions = DB::table('sessions')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('last_activity')
            ->get()
            ->map(fn (object $session) => [
                'id' => $session->id,
                'ip_address' => $session->ip_address,
                'user_agent' => (string) ($session->user_agent ?? ''),
                'is_current' => $session->id === $currentId,
                'last_active' => CarbonImmutable::createFromTimestamp((int) $session->last_activity)->toIso8601String(),
            ])
            ->values()
            ->all();

        return response()->json(['data' => $sessions]);
    }

    public function revokeOtherSessions(Request $request): Response
    {
        DB::table('sessions')
            ->where('user_id', $request->user()->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();

        return response()->noContent();
    }
}
