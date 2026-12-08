<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Login;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    public function login(Login $request): JsonResponse
    {
        $credentials = $request->validated();

        if (! Auth::attempt($credentials, false)) {
            throw ValidationException::withMessages([
                'email' => 'Las credenciales no son válidas.',
            ]);
        }

        $user = $request->user();

        if (! $user->canAccessAdminPanel() || ! $this->belongsToCurrentTenant($user)) {
            Auth::guard('web')->logout();

            throw ValidationException::withMessages([
                'email' => 'Las credenciales no son válidas.',
            ]);
        }

        $request->session()->regenerate();

        return $this->userPayload($request);
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function me(Request $request): JsonResponse
    {
        return $this->userPayload($request);
    }

    private function belongsToCurrentTenant($user): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        $tenant = app(TenantContext::class)->get();

        return $tenant !== null && $user->tenant_id === $tenant->id;
    }

    private function userPayload(Request $request): JsonResponse
    {
        $user = $request->user();
        $tenant = $user->tenant;

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role?->value,
                'role_label' => $user->role?->label(),
                'is_super_admin' => $user->isSuperAdmin(),
                'role_title' => $user->role_title,
                'bio' => $user->bio,
                'avatar_path' => $user->avatar_path,
                'created_at' => $user->created_at?->toIso8601String(),
                'tenant' => $tenant === null ? null : [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'slug' => $tenant->slug,
                ],
            ],
        ]);
    }
}
