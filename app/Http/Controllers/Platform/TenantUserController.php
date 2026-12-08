<?php

namespace App\Http\Controllers\Platform;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\TenantUserResource;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TenantUserController extends Controller
{
    public function index(Tenant $tenant): AnonymousResourceCollection
    {
        $users = User::withoutGlobalScopes()
            ->where('tenant_id', $tenant->id)
            ->orderBy('name')
            ->get();

        return TenantUserResource::collection($users);
    }

    public function store(Request $request, Tenant $tenant): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:120'],
            'role' => ['required', Rule::in([UserRole::TenantAdmin->value, UserRole::Staff->value])],
        ]);

        $user = User::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'is_admin' => true,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $validated['role'],
        ]);

        return (new TenantUserResource($user))->response()->setStatusCode(201);
    }

    public function update(Request $request, string $user): TenantUserResource
    {
        $model = User::withoutGlobalScopes()->findOrFail($user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', Rule::unique('users', 'email')->ignore($model->id)],
            'password' => ['nullable', 'string', 'min:8', 'max:120'],
            'role' => ['required', Rule::in([UserRole::TenantAdmin->value, UserRole::Staff->value])],
        ]);

        if ($model->role === UserRole::TenantAdmin && $validated['role'] !== UserRole::TenantAdmin->value) {
            $this->ensureAnotherTenantAdminExists($model);
        }

        $model->fill([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
        ]);

        if (! empty($validated['password'])) {
            $model->password = $validated['password'];
        }

        $model->save();

        return new TenantUserResource($model);
    }

    public function destroy(string $user): Response
    {
        $model = User::withoutGlobalScopes()->findOrFail($user);

        if ($model->role === UserRole::TenantAdmin) {
            $this->ensureAnotherTenantAdminExists($model);
        }

        $model->delete();

        return response()->noContent();
    }

    private function ensureAnotherTenantAdminExists(User $user): void
    {
        $admins = User::withoutGlobalScopes()
            ->where('tenant_id', $user->tenant_id)
            ->where('role', UserRole::TenantAdmin->value)
            ->whereKeyNot($user->id)
            ->count();

        if ($admins === 0) {
            throw ValidationException::withMessages([
                'role' => 'El negocio debe conservar al menos un administrador.',
            ]);
        }
    }
}
