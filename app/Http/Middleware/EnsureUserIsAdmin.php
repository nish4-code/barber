<?php

namespace App\Http\Middleware;

use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            abort(401, 'No autenticado.');
        }

        if (! $user->canAccessAdminPanel()) {
            abort(403, 'No tienes permisos de administrador.');
        }

        if (! $user->isSuperAdmin()) {
            $tenant = app(TenantContext::class)->get();

            if ($tenant === null || $user->tenant_id !== $tenant->id) {
                abort(403, 'No tienes acceso a este negocio.');
            }
        }

        return $next($request);
    }
}
