<?php

namespace Tests\Feature;

use App\Models\AmbiencePoint;
use App\Models\NavLink;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Testimonial;
use App\Services\LandingPageContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LandingPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_renders_content_stored_in_database(): void
    {
        ShopSetting::factory()->create([
            'brand_full' => 'NAVAJA NEGRA',
            'meta_title' => 'Navaja Negra — Barbería',
            'phone' => '+34 611 22 33 44',
        ]);
        Service::factory()->create(['name' => 'Corte navaja', 'price' => 30, 'duration_minutes' => 40]);
        AmbiencePoint::factory()->create(['title' => 'Música en vivo']);
        NavLink::factory()->create(['label' => 'Inicio', 'href' => '#inicio']);
        Testimonial::factory()->create(['quote' => 'Siempre vuelvo.']);

        $response = $this->get(route('landing'));

        $response->assertOk();
        $response->assertSee('<title>Navaja Negra — Barbería</title>', false);
        $response->assertSee('NAVAJA NEGRA', false);
        $response->assertSee('Corte navaja', false);
        $response->assertSee('Música en vivo', false);
        $response->assertSee('Siempre vuelvo.', false);
        $response->assertSee('+34 611 22 33 44', false);
    }

    public function test_landing_hides_inactive_services_and_links(): void
    {
        ShopSetting::factory()->create();
        Service::factory()->create(['name' => 'Servicio visible']);
        Service::factory()->inactive()->create(['name' => 'Servicio oculto']);
        NavLink::factory()->create(['label' => 'Enlace oculto', 'is_active' => false]);

        $response = $this->get(route('landing'));

        $response->assertSee('Servicio visible', false);
        $response->assertDontSee('Servicio oculto', false);
        $response->assertDontSee('Enlace oculto', false);
    }

    public function test_landing_formats_price_and_duration_for_the_frontend(): void
    {
        ShopSetting::factory()->create();
        Service::factory()->create(['name' => 'Skin fade', 'price' => 32, 'duration_minutes' => 50, 'currency_symbol' => 'S/']);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('S/ 32', $content['services'][0]['price']);
        $this->assertSame('50 MIN', $content['services'][0]['duration']);
    }
}
