<?php

namespace App\Http\Middleware;

use App\Enums\TenantStatus;
use App\Models\Tenant;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $context = app(TenantContext::class);
        $host = strtolower($request->getHost());
        $base = strtolower((string) config('tenancy.base_domain'));
        $platformHost = strtolower(config('tenancy.platform_subdomain').'.'.$base);

        if ($host === $platformHost) {
            $context->clear();

            return $next($request);
        }

        $tenant = $this->resolveTenant($request, $host, $base);

        if ($tenant !== null) {
            if ($tenant->status === TenantStatus::Suspended) {
                abort(503, 'Este negocio está temporalmente suspendido.');
            }

            $context->set($tenant);
        }

        return $next($request);
    }

    private function resolveTenant(Request $request, string $host, string $base): ?Tenant
    {
        if ($host === $base) {
            $slug = $request->query('tenant');

            return is_string($slug) && $slug !== ''
                ? Tenant::query()->where('slug', $slug)->first()
                : null;
        }

        if (str_ends_with($host, '.'.$base)) {
            $subdomain = substr($host, 0, -strlen('.'.$base));

            if (str_contains($subdomain, '.')) {
                $subdomain = explode('.', $subdomain)[0];
            }

            return Tenant::query()
                ->where('slug', $subdomain)
                ->orWhere('custom_domain', $host)
                ->first();
        }

        return Tenant::query()->where('custom_domain', $host)->first();
    }
}
