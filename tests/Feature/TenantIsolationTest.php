<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Tenant;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_queries_are_scoped_to_the_current_tenant(): void
    {
        $other = Tenant::factory()->create();

        Service::factory()->create(['name' => 'Servicio propio']);
        Service::factory()->create(['tenant_id' => $other->id, 'name' => 'Servicio ajeno']);

        $this->assertSame(['Servicio propio'], Service::query()->pluck('name')->all());
        $this->assertTrue(Service::query()->where('name', 'Servicio ajeno')->doesntExist());
    }

    public function test_new_records_are_assigned_to_the_current_tenant(): void
    {
        $service = Service::factory()->create();

        $this->assertSame($this->tenant->id, $service->tenant_id);
    }

    public function test_subdomain_resolves_the_correct_tenant(): void
    {
        $other = Tenant::factory()->create(['slug' => 'otro-negocio']);
        ShopSetting::factory()->create(['tenant_id' => $other->id, 'brand_full' => 'OTRO NEGOCIO']);

        $response = $this->get('http://otro-negocio.localhost/');

        $response->assertOk();
        $this->assertSame('OTRO NEGOCIO', $response->viewData('landing')['brandFull']);
        $this->assertSame($other->id, app(TenantContext::class)->id());
    }

    public function test_landing_uses_the_custom_tenant_theme(): void
    {
        ShopSetting::factory()->create([
            'tenant_id' => $this->tenant->id,
            'design' => 'salon',
            'theme_preset' => 'sage',
            'primary_color' => '#123456',
            'accent_color' => '#654321',
        ]);

        $response = $this->get('http://'.$this->tenant->slug.'.localhost/');

        $response->assertOk();
        $response->assertSee('--color-copper: #123456', false);
        $response->assertSee('--color-rust: #654321', false);
        $response->assertSee('data-design="salon"', false);
    }

    public function test_suspended_tenant_is_unavailable(): void
    {
        $suspended = Tenant::factory()->suspended()->create(['slug' => 'suspendido']);
        ShopSetting::factory()->create(['tenant_id' => $suspended->id]);

        $this->get('http://suspendido.localhost/')->assertStatus(503);
    }

    public function test_platform_host_redirects_to_the_platform_panel(): void
    {
        $this->get('http://admin.localhost/')->assertRedirect('/platform');
    }

    public function test_admin_from_another_tenant_cannot_access_the_panel(): void
    {
        $other = Tenant::factory()->create();
        $foreignAdmin = User::factory()->admin()->create(['tenant_id' => $other->id]);

        $this->actingAs($foreignAdmin)
            ->getJson('/api/v1/admin/services')
            ->assertForbidden();
    }
}
