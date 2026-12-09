<?php

namespace App\Http\Middleware;

use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSuperAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            abort(401, 'No autenticado.');
        }

        if (! $user->isSuperAdmin()) {
            abort(403, 'Solo el super administrador puede acceder a esta sección.');
        }

        app(TenantContext::class)->clear();

        return $next($request);
    }
}
