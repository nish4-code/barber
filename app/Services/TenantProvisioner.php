<?php

namespace App\Services;

use App\Enums\TenantStatus;
use App\Enums\UserRole;
use App\Models\BusinessHour;
use App\Models\ShopSetting;
use App\Models\Tenant;
use App\Models\User;
use App\Support\LandingTheme;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TenantProvisioner
{
    public function create(array $data): Tenant
    {
        return DB::transaction(function () use ($data): Tenant {
            $tenant = Tenant::query()->create([
                'name' => $data['name'],
                'slug' => $data['slug'],
                'status' => $data['status'] ?? TenantStatus::Active,
                'plan' => $data['plan'] ?? null,
                'billing_amount' => $data['billing_amount'] ?? null,
                'billing_currency' => $data['billing_currency'] ?? 'S/',
                'custom_domain' => $data['custom_domain'] ?? null,
            ]);

            $designs = config('landing_designs.designs');
            $designKey = $data['design'] ?? null;

            if ($designKey === null || ! isset($designs[$designKey])) {
                $designKey = 'barber';
            }

            $presets = config('landing_presets.presets');
            $presetKey = $data['theme_preset'] ?? null;

            if ($presetKey === null || ! isset($presets[$presetKey]) || ! LandingTheme::isCompatible($designKey, $presetKey)) {
                $presetKey = LandingTheme::defaultPalette($designKey);
            }

            $this->createDefaultSettings($tenant, $designKey, $designs[$designKey], $presetKey, $data);
            $this->createDefaultHours($tenant);

            if (isset($data['admin_email'], $data['admin_name'], $data['admin_password'])) {
                User::withoutGlobalScopes()->create([
                    'tenant_id' => $tenant->id,
                    'role' => UserRole::TenantAdmin,
                    'is_admin' => true,
                    'name' => $data['admin_name'],
                    'email' => $data['admin_email'],
                    'password' => $data['admin_password'],
                ]);
            }

            return $tenant;
        });
    }

    private function createDefaultSettings(Tenant $tenant, string $designKey, array $design, string $presetKey, array $data): void
    {
        $brand = Str::upper($tenant->name);
        $slug = Str::slug($tenant->name);

        ShopSetting::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'brand_top' => $brand,
            'brand_bottom' => '',
            'brand_full' => $brand,
            'design' => $designKey,
            'theme_preset' => $presetKey,
            'primary_color' => $data['primary_color'] ?? null,
            'accent_color' => $data['accent_color'] ?? null,
            'category' => $design['copy']['category'],
            'city' => 'TU CIUDAD',
            'since_label' => 'DESDE '.now()->year,
            'hours_short' => 'LUN—SÁB · 10—20H',
            'hours_line_one' => 'LUN—SÁB',
            'hours_line_two' => '10:00—20:00',
            'address_short' => 'TU DIRECCIÓN',
            'address_line_one' => 'Calle Principal, 00',
            'address_line_two' => 'Tu ciudad',
            'phone' => '+51 000 000 000',
            'email' => 'hola@'.$slug.'.test',
            'instagram' => '@'.$slug,
            'intro' => $design['copy']['intro'],
            'ambience' => $design['copy']['ambience'],
            'space' => $design['copy']['space'],
            'hero_image_path' => $design['images']['hero'],
            'ambience_image_path' => $design['images']['ambience'],
            'space_image_path' => $design['images']['space'],
            'meta_title' => $tenant->name.' — Reservas online',
            'meta_description' => 'Reserva tu próxima cita en '.$tenant->name.'.',
            'copyright_year' => (string) now()->year,
            'slot_interval_minutes' => 30,
            'loyalty_visits_threshold' => 5,
            'loyalty_discount_percent' => 10,
        ]);
    }

    private function createDefaultHours(Tenant $tenant): void
    {
        foreach (range(0, 6) as $dayOfWeek) {
            $isClosed = $dayOfWeek === 0;

            BusinessHour::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'day_of_week' => $dayOfWeek,
                'opens_at' => $isClosed ? null : '10:00:00',
                'closes_at' => $isClosed ? null : '20:00:00',
                'is_closed' => $isClosed,
            ]);
        }
    }
}
