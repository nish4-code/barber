<?php

namespace App\Http\Controllers\Platform;

use App\Enums\TenantStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\TenantResource;
use App\Models\ShopSetting;
use App\Models\Tenant;
use App\Services\TenantProvisioner;
use App\Support\LandingTheme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class TenantController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $tenants = Tenant::query()
            ->with('shopSetting:id,tenant_id,theme_preset,primary_color,accent_color,design')
            ->withCount(['users', 'services', 'bookings'])
            ->orderBy('name')
            ->get();

        return TenantResource::collection($tenants);
    }

    public function store(Request $request, TenantProvisioner $provisioner): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:60', 'alpha_dash', 'unique:tenants,slug'],
            'status' => ['nullable', Rule::enum(TenantStatus::class)],
            'plan' => ['nullable', 'string', 'max:40'],
            'billing_amount' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'billing_currency' => ['nullable', 'string', 'max:8'],
            'custom_domain' => ['nullable', 'string', 'max:120', 'unique:tenants,custom_domain'],
            'design' => ['nullable', 'string', Rule::in(LandingTheme::designKeys())],
            'theme_preset' => ['nullable', 'string', Rule::in(array_keys(config('landing_presets.presets')))],
            'primary_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'accent_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'admin_name' => ['required', 'string', 'max:120'],
            'admin_email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'admin_password' => ['required', 'string', 'min:8', 'max:120'],
        ]);

        $tenant = $provisioner->create($validated);

        $tenant->load('shopSetting')->loadCount(['users', 'services', 'bookings']);

        return (new TenantResource($tenant))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Tenant $tenant): TenantResource
    {
        return new TenantResource($tenant->load('shopSetting')->loadCount(['users', 'services', 'bookings']));
    }

    public function update(Request $request, Tenant $tenant): TenantResource
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:60', 'alpha_dash', Rule::unique('tenants', 'slug')->ignore($tenant->id)],
            'status' => ['required', Rule::enum(TenantStatus::class)],
            'plan' => ['nullable', 'string', 'max:40'],
            'billing_amount' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'billing_currency' => ['nullable', 'string', 'max:8'],
            'custom_domain' => ['nullable', 'string', 'max:120', Rule::unique('tenants', 'custom_domain')->ignore($tenant->id)],
            'design' => ['nullable', 'string', Rule::in(LandingTheme::designKeys())],
            'theme_preset' => ['nullable', 'string', Rule::in(array_keys(config('landing_presets.presets')))],
            'primary_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'accent_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
        ]);

        $tenant->update(collect($validated)->only(['name', 'slug', 'status', 'plan', 'billing_amount', 'billing_currency', 'custom_domain'])->all());
        $this->syncTheme($tenant, $validated);

        return new TenantResource($tenant->load('shopSetting')->loadCount(['users', 'services', 'bookings']));
    }

    private function syncTheme(Tenant $tenant, array $data): void
    {
        $settings = ShopSetting::withoutGlobalScopes()->where('tenant_id', $tenant->id)->first();

        if ($settings === null) {
            return;
        }

        $presets = config('landing_presets.presets');
        $targetDesign = isset($data['design']) && in_array($data['design'], LandingTheme::designKeys(), true)
            ? $data['design']
            : $settings->design;
        $designChanged = $targetDesign !== $settings->design;
        $updates = [];

        if ($designChanged) {
            $updates['design'] = $targetDesign;
            $updates = [...$updates, ...$this->defaultImagesFor($settings, $targetDesign)];
        }

        $requestedPreset = $data['theme_preset'] ?? null;
        $paletteChanged = $requestedPreset !== null && isset($presets[$requestedPreset]);

        if ($paletteChanged || $designChanged) {
            $palette = $paletteChanged && LandingTheme::isCompatible($targetDesign, $requestedPreset)
                ? $requestedPreset
                : LandingTheme::defaultPalette($targetDesign);

            $updates['theme_preset'] = $palette;
            $updates['primary_color'] = $paletteChanged && $palette === $requestedPreset
                ? ($data['primary_color'] ?? null)
                : null;
            $updates['accent_color'] = $paletteChanged && $palette === $requestedPreset
                ? ($data['accent_color'] ?? null)
                : null;
        }

        if ($updates !== []) {
            $settings->update($updates);
        }
    }

    private function defaultImagesFor(ShopSetting $settings, string $design): array
    {
        $defaults = LandingTheme::allDefaultImages();
        $target = LandingTheme::images($design);
        $columns = [
            'hero' => 'hero_image_path',
            'ambience' => 'ambience_image_path',
            'space' => 'space_image_path',
        ];
        $updates = [];

        foreach ($columns as $slot => $column) {
            $current = $settings->{$column};

            if ($current === null || $current === '' || in_array($current, $defaults[$slot] ?? [], true)) {
                $updates[$column] = $target[$slot];
            }
        }

        return $updates;
    }

    public function destroy(Tenant $tenant): Response
    {
        $tenant->delete();

        return response()->noContent();
    }
}
