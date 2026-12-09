<?php

namespace App\Services;

use App\Enums\TenantStatus;
use App\Enums\UserRole;
use App\Models\AmbiencePoint;
use App\Models\BusinessHour;
use App\Models\NavLink;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Tenant;
use App\Models\Testimonial;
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

            $design = $designs[$designKey];
            $tone = $design['tone'] ?? 'dark';

            $this->createDefaultSettings($tenant, $designKey, $design, $presetKey, $data);
            $this->createDefaultHours($tenant);
            $this->createDefaultServices($tenant, $tone);
            $this->createDefaultNavLinks($tenant);
            $this->createDefaultAmbiencePoints($tenant, $tone);
            $this->createDefaultPortfolio($tenant, $tone);
            $this->createDefaultTestimonial($tenant, $tone);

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

    public function backfillMissingDefaults(Tenant $tenant): void
    {
        $settings = ShopSetting::withoutGlobalScopes()->where('tenant_id', $tenant->id)->first();
        $designKey = $settings?->design ?? 'barber';
        $design = config("landing_designs.designs.{$designKey}") ?? config('landing_designs.designs.barber');
        $tone = $design['tone'] ?? 'dark';

        if (! BusinessHour::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultHours($tenant);
        }

        if (! Service::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultServices($tenant, $tone);
        }

        if (! NavLink::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultNavLinks($tenant);
        }

        if (! AmbiencePoint::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultAmbiencePoints($tenant, $tone);
        }

        if (! PortfolioItem::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultPortfolio($tenant, $tone);
        }

        if (! Testimonial::withoutGlobalScopes()->where('tenant_id', $tenant->id)->exists()) {
            $this->createDefaultTestimonial($tenant, $tone);
        }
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

    private function createDefaultServices(Tenant $tenant, string $tone): void
    {
        $services = $tone === 'light'
            ? [
                [
                    'name' => 'Corte y brushing',
                    'detail' => 'Diagnóstico capilar, lavado nutritivo, corte a medida y secado con volumen suave',
                    'duration_minutes' => 60,
                    'price' => 65,
                    'icon' => 'scissors',
                    'is_featured' => false,
                ],
                [
                    'name' => 'Balayage e iluminación',
                    'detail' => 'Mechas personalizadas sin amoniaco, matiz luminoso y tratamiento sellador',
                    'duration_minutes' => 150,
                    'price' => 240,
                    'icon' => 'sparkle',
                    'is_featured' => true,
                ],
                [
                    'name' => 'Hidratación botánica profunda',
                    'detail' => 'Mascarilla nutritiva, masaje craneal y sellado de brillo',
                    'duration_minutes' => 45,
                    'price' => 85,
                    'icon' => 'droplets',
                    'is_featured' => false,
                ],
                [
                    'name' => 'Manicure spa y esmaltado',
                    'detail' => 'Limpieza de cutículas, exfoliación suave, masaje de manos y acabado en gel',
                    'duration_minutes' => 45,
                    'price' => 55,
                    'icon' => 'flower',
                    'is_featured' => false,
                ],
            ]
            : [
                [
                    'name' => 'Corte de precisión',
                    'detail' => 'Asesoría de estilo, corte a tijera o fade degradado, lavado y acabado',
                    'duration_minutes' => 45,
                    'price' => 45,
                    'icon' => 'scissors',
                    'is_featured' => false,
                ],
                [
                    'name' => 'Corte y barba completa',
                    'detail' => 'Corte personalizado, perfilado de barba con navaja, toalla caliente y bálsamo',
                    'duration_minutes' => 60,
                    'price' => 70,
                    'icon' => 'sparkle',
                    'is_featured' => true,
                ],
                [
                    'name' => 'Perfilado de barba',
                    'detail' => 'Diseño de contorno a navaja, aceite hidratante y toalla aromática',
                    'duration_minutes' => 30,
                    'price' => 35,
                    'icon' => 'circle-dashed',
                    'is_featured' => false,
                ],
                [
                    'name' => 'Skin fade y textura',
                    'detail' => 'Degradado limpio al ras con acabado texturizado y producto mate',
                    'duration_minutes' => 45,
                    'price' => 50,
                    'icon' => 'contrast',
                    'is_featured' => false,
                ],
            ];

        foreach ($services as $index => $service) {
            Service::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'name' => $service['name'],
                'detail' => $service['detail'],
                'duration_minutes' => $service['duration_minutes'],
                'price' => $service['price'],
                'currency_symbol' => 'S/',
                'icon' => $service['icon'],
                'is_featured' => $service['is_featured'],
                'is_active' => true,
                'sort_order' => $index + 1,
            ]);
        }
    }

    private function createDefaultNavLinks(Tenant $tenant): void
    {
        $links = [
            ['label' => 'Servicios', 'href' => '#servicios'],
            ['label' => 'El espacio', 'href' => '#ambiente'],
            ['label' => 'La casa', 'href' => '#casa'],
            ['label' => 'Reservar', 'href' => '#reservar'],
        ];

        foreach ($links as $index => $link) {
            NavLink::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'label' => $link['label'],
                'href' => $link['href'],
                'is_active' => true,
                'sort_order' => $index + 1,
            ]);
        }
    }

    private function createDefaultAmbiencePoints(Tenant $tenant, string $tone): void
    {
        $points = $tone === 'light'
            ? [
                ['title' => 'Diagnóstico personalizado', 'subtitle' => 'Evaluamos tu cabello y piel antes de cada servicio'],
                ['title' => 'Fórmulas nobles', 'subtitle' => 'Productos seleccionados para cuidar el brillo natural'],
                ['title' => 'Atención sin prisa', 'subtitle' => 'Cada cita tiene su tiempo reservado solo para ti'],
            ]
            : [
                ['title' => 'Oficio de precisión', 'subtitle' => 'Cada corte y barba se adapta a tus facciones'],
                ['title' => 'Toalla caliente y navaja', 'subtitle' => 'Acabado clásico con productos de primera línea'],
                ['title' => 'Puntualidad real', 'subtitle' => 'Tu turno reservado te espera sin filas ni demoras'],
            ];

        foreach ($points as $index => $point) {
            AmbiencePoint::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'title' => $point['title'],
                'subtitle' => $point['subtitle'],
                'sort_order' => $index + 1,
            ]);
        }
    }

    private function createDefaultPortfolio(Tenant $tenant, string $tone): void
    {
        $items = $tone === 'light'
            ? [
                ['title' => 'Balayage miel', 'category' => 'Color', 'image_path' => '/images/salon-work-1.jpg'],
                ['title' => 'Recogido suave', 'category' => 'Peinado', 'image_path' => '/images/salon-work-2.jpg'],
                ['title' => 'Manicure nude spa', 'category' => 'Manicure', 'image_path' => '/images/salon-work-3.jpg'],
                ['title' => 'Tratamiento facial botánico', 'category' => 'Cuidado facial', 'image_path' => '/images/salon-work-4.jpg'],
            ]
            : [
                ['title' => 'Skin fade limpio', 'category' => 'Degradado', 'image_path' => '/images/barber-work-1.jpg'],
                ['title' => 'Perfilado de barba', 'category' => 'Barba y navaja', 'image_path' => '/images/barber-work-2.jpg'],
                ['title' => 'Corte clásico a tijera', 'category' => 'Tijera', 'image_path' => '/images/barber-work-3.jpg'],
                ['title' => 'Degradado con textura', 'category' => 'Estilo urbano', 'image_path' => '/images/barber-work-4.jpg'],
            ];

        foreach ($items as $index => $item) {
            PortfolioItem::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id,
                'title' => $item['title'],
                'category' => $item['category'],
                'image_path' => $item['image_path'],
                'is_active' => true,
                'sort_order' => $index + 1,
            ]);
        }
    }

    private function createDefaultTestimonial(Tenant $tenant, string $tone): void
    {
        Testimonial::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id,
            'quote' => $tone === 'light'
                ? 'Salí con el cabello más luminoso que nunca. Se toman el tiempo de escucharte y el resultado se nota desde el primer día.'
                : 'El mejor corte que me he hecho en años. Puntuales, detallistas y un ambiente impecable.',
            'author_label' => $tone === 'light' ? 'VALERIA M. · CLIENTA HABITUAL' : 'CARLOS R. · CLIENTE HABITUAL',
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }
}
