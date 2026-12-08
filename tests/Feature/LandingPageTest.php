<?php

namespace Tests\Feature;

use App\Models\AmbiencePoint;
use App\Models\NavLink;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Testimonial;
use App\Models\User;
use App\Services\LandingPageContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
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

    public function test_landing_uses_the_design_selected_in_database(): void
    {
        ShopSetting::factory()->create(['design' => 'salon']);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('salon', $content['design']);
        $this->assertSame('/images/salon-hero.jpg', $content['images']['hero']);
        $this->assertSame('/images/salon-ambience.jpg', $content['images']['ambience']);
        $this->assertSame('/images/salon-space.jpg', $content['images']['space']);

        $this->get(route('landing'))
            ->assertOk()
            ->assertSee('data-design="salon"', false);
    }

    public function test_landing_supports_the_bold_design(): void
    {
        ShopSetting::factory()->create(['design' => 'bold']);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('bold', $content['design']);
        $this->assertSame('/images/bold-hero.jpg', $content['images']['hero']);

        $this->get(route('landing'))
            ->assertOk()
            ->assertSee('data-design="bold"', false);
    }

    public function test_landing_supports_the_minimal_design(): void
    {
        ShopSetting::factory()->create(['design' => 'minimal']);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('minimal', $content['design']);
        $this->assertSame('/images/minimal-hero.jpg', $content['images']['hero']);

        $this->get(route('landing'))
            ->assertOk()
            ->assertSee('data-design="minimal"', false);
    }

    public function test_salon_design_preserves_custom_uploaded_images(): void
    {
        ShopSetting::factory()->create([
            'design' => 'salon',
            'hero_image_path' => '/storage/landing/custom-hero.jpg',
        ]);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('/storage/landing/custom-hero.jpg', $content['images']['hero']);
        $this->assertSame('/images/salon-ambience.jpg', $content['images']['ambience']);
    }

    public function test_landing_defaults_to_the_barber_design(): void
    {
        ShopSetting::factory()->create();

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('barber', $content['design']);

        $this->get(route('landing'))
            ->assertOk()
            ->assertSee('data-design="barber"', false);
    }

    public function test_landing_formats_price_and_duration_for_the_frontend(): void
    {
        ShopSetting::factory()->create();
        Service::factory()->create(['name' => 'Skin fade', 'price' => 32, 'duration_minutes' => 50, 'currency_symbol' => 'S/']);

        $content = app(LandingPageContent::class)->build();

        $this->assertSame('S/ 32', $content['services'][0]['price']);
        $this->assertSame('50 MIN', $content['services'][0]['duration']);
    }

    public function test_landing_includes_active_portfolio_items(): void
    {
        ShopSetting::factory()->create();
        PortfolioItem::factory()->create(['title' => 'Balayage miel', 'category' => 'Color', 'is_active' => true]);
        PortfolioItem::factory()->create(['title' => 'Trabajo oculto', 'category' => 'Otro', 'is_active' => false]);

        $content = app(LandingPageContent::class)->build();

        $this->assertCount(1, $content['portfolio']);
        $this->assertSame('Balayage miel', $content['portfolio'][0]['title']);
    }

    public function test_media_route_serves_uploaded_public_files(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('landing/sample.txt', 'hello-media');

        $this->get('/media/landing/sample.txt')
            ->assertOk();

        $this->get('/media/landing/missing.txt')
            ->assertNotFound();
    }

    public function test_admin_can_reorder_collection_items(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $first = PortfolioItem::factory()->create(['title' => 'Primero', 'sort_order' => 1]);
        $second = PortfolioItem::factory()->create(['title' => 'Segundo', 'sort_order' => 2]);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/reorder', [
                'resource' => 'portfolio-items',
                'ids' => [$second->id, $first->id],
            ])
            ->assertNoContent();

        $this->assertSame(1, $second->fresh()->sort_order);
        $this->assertSame(2, $first->fresh()->sort_order);
    }
}
