<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BusinessHour;
use App\Models\Customer;
use App\Models\NavLink;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Tenant;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlatformApiTest extends TestCase
{
    use RefreshDatabase;

    private function superAdmin(): User
    {
        return User::factory()->superAdmin()->create(['email' => 'super@example.com']);
    }

    public function test_super_admin_can_log_in_on_the_platform_host(): void
    {
        $this->superAdmin();

        $this->postJson('http://admin.localhost/api/v1/admin/login', [
            'email' => 'super@example.com',
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJsonPath('data.is_super_admin', true)
            ->assertJsonPath('data.role', 'super_admin');
    }

    public function test_tenant_admin_cannot_access_the_platform(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/platform/tenants')
            ->assertForbidden();
    }

    public function test_super_admin_can_create_a_tenant_with_defaults_and_admin(): void
    {
        $this->actingAs($this->superAdmin())
            ->postJson('/api/v1/platform/tenants', [
                'name' => 'Nuevo Salón',
                'slug' => 'nuevo-salon',
                'admin_name' => 'Admin Nuevo',
                'admin_email' => 'nuevo@example.com',
                'admin_password' => 'password123',
            ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'nuevo-salon');

        $tenant = Tenant::query()->where('slug', 'nuevo-salon')->firstOrFail();

        $this->assertSame(1, ShopSetting::withoutGlobalScopes()->where('tenant_id', $tenant->id)->count());
        $this->assertSame(7, BusinessHour::withoutGlobalScopes()->where('tenant_id', $tenant->id)->count());
        $this->assertDatabaseHas('users', [
            'email' => 'nuevo@example.com',
            'tenant_id' => $tenant->id,
            'role' => 'tenant_admin',
        ]);
    }

    public function test_platform_lists_all_tenants_regardless_of_the_resolved_context(): void
    {
        $other = Tenant::factory()->create();

        User::factory()->admin()->create(['tenant_id' => $other->id]);
        User::factory()->admin()->create(['tenant_id' => $this->tenant->id]);

        $response = $this->actingAs($this->superAdmin())
            ->getJson('/api/v1/platform/tenants');

        $response->assertOk();

        $otherPayload = collect($response->json('data'))->firstWhere('id', $other->id);

        $this->assertNotNull($otherPayload);
        $this->assertSame(1, $otherPayload['users_count']);
    }

    public function test_super_admin_can_inspect_tenant_customers_and_bookings(): void
    {
        $tenant = Tenant::factory()->create(['name' => 'Negocio Inspeccionado']);

        app(TenantContext::class)->run($tenant, function (): void {
            $customer = Customer::factory()->create(['name' => 'Cliente Uno']);

            Booking::factory()->confirmed()->create([
                'customer_id' => $customer->id,
                'customer_name' => $customer->name,
                'customer_phone' => $customer->phone,
                'starts_at' => now()->subDay(),
                'ends_at' => now()->subDay()->addMinutes(45),
            ]);
        });

        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->getJson('/api/v1/platform/tenants/'.$tenant->id.'/customers')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Cliente Uno');

        $this->actingAs($admin)
            ->getJson('/api/v1/platform/tenants/'.$tenant->id.'/bookings')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_super_admin_can_generate_platform_reports_and_download_csv(): void
    {
        $tenant = Tenant::factory()->create(['name' => 'Negocio Reportes']);

        app(TenantContext::class)->run($tenant, function (): void {
            Booking::factory()->confirmed()->create([
                'customer_name' => 'Ana Reportes',
                'customer_phone' => '+51 900 000 000',
                'starts_at' => now()->subDay(),
                'ends_at' => now()->subDay()->addMinutes(45),
            ]);
        });

        $from = now()->subDays(7)->toDateString();
        $to = now()->toDateString();
        $admin = $this->superAdmin();

        $summary = $this->actingAs($admin)
            ->getJson('/api/v1/platform/reports/summary?from='.$from.'&to='.$to)
            ->assertOk();

        $row = collect($summary->json('data.tenants'))->firstWhere('id', $tenant->id);

        $this->assertNotNull($row);
        $this->assertSame(1, $row['bookings']);

        $this->actingAs($admin)
            ->getJson('/api/v1/platform/tenants/'.$tenant->id.'/report?from='.$from.'&to='.$to)
            ->assertOk()
            ->assertJsonPath('data.report.kpis.bookings.value', 1);

        $this->actingAs($admin)
            ->get('/api/v1/platform/reports/bookings.csv?from='.$from.'&to='.$to)
            ->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
    }

    public function test_super_admin_can_create_tenant_with_a_landing_preset(): void
    {
        $this->actingAs($this->superAdmin())
            ->postJson('/api/v1/platform/tenants', [
                'name' => 'Sage Studio',
                'slug' => 'sage-studio',
                'design' => 'salon',
                'theme_preset' => 'sage',
                'admin_name' => 'Admin Sage',
                'admin_email' => 'sage@example.com',
                'admin_password' => 'password123',
            ])
            ->assertCreated();

        $tenant = Tenant::query()->where('slug', 'sage-studio')->firstOrFail();
        $settings = ShopSetting::withoutGlobalScopes()->where('tenant_id', $tenant->id)->firstOrFail();

        $this->assertSame('sage', $settings->theme_preset);
        $this->assertSame('salon', $settings->design);
        $this->assertSame('/images/salon-hero.jpg', $settings->hero_image_path);
        $this->assertStringContainsString('SALÓN DE BELLEZA', $settings->category);
    }

    public function test_super_admin_can_update_a_tenant_landing_theme(): void
    {
        $tenant = Tenant::factory()->create();
        ShopSetting::factory()->create([
            'tenant_id' => $tenant->id,
            'design' => 'barber',
            'theme_preset' => 'classic',
        ]);

        $this->actingAs($this->superAdmin())
            ->putJson('/api/v1/platform/tenants/'.$tenant->id, [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'status' => 'active',
                'plan' => 'starter',
                'design' => 'bold',
                'theme_preset' => 'noir',
                'primary_color' => '#112233',
                'accent_color' => '#445566',
            ])
            ->assertOk()
            ->assertJsonPath('data.theme.preset', 'noir')
            ->assertJsonPath('data.theme.design', 'bold');

        $settings = ShopSetting::withoutGlobalScopes()->where('tenant_id', $tenant->id)->firstOrFail();

        $this->assertSame('noir', $settings->theme_preset);
        $this->assertSame('bold', $settings->design);
        $this->assertSame('#112233', $settings->primary_color);
        $this->assertSame('#445566', $settings->accent_color);
    }

    public function test_changing_tenant_design_refreshes_only_default_images(): void
    {
        $tenant = Tenant::factory()->create();
        $settings = ShopSetting::factory()->create([
            'tenant_id' => $tenant->id,
            'design' => 'barber',
            'hero_image_path' => '/storage/landing/hero-custom.jpg',
            'ambience_image_path' => '/images/ambience-detail.jpg',
            'space_image_path' => '/images/space-interior.jpg',
        ]);

        $this->actingAs($this->superAdmin())
            ->putJson('/api/v1/platform/tenants/'.$tenant->id, [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'status' => 'active',
                'design' => 'salon',
                'theme_preset' => 'blush',
            ])
            ->assertOk()
            ->assertJsonPath('data.theme.design', 'salon');

        $settings->refresh();

        $this->assertSame('salon', $settings->design);
        $this->assertSame('/storage/landing/hero-custom.jpg', $settings->hero_image_path);
        $this->assertSame('/images/salon-ambience.jpg', $settings->ambience_image_path);
        $this->assertSame('/images/salon-space.jpg', $settings->space_image_path);
    }

    public function test_incompatible_palette_falls_back_to_the_design_palette(): void
    {
        $tenant = Tenant::factory()->create();
        $settings = ShopSetting::factory()->create([
            'tenant_id' => $tenant->id,
            'design' => 'barber',
            'theme_preset' => 'classic',
        ]);

        $this->actingAs($this->superAdmin())
            ->putJson('/api/v1/platform/tenants/'.$tenant->id, [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'status' => 'active',
                'design' => 'salon',
                'theme_preset' => 'noir',
                'primary_color' => '#000000',
                'accent_color' => '#ffffff',
            ])
            ->assertOk()
            ->assertJsonPath('data.theme.preset', 'blush');

        $settings->refresh();

        $this->assertSame('salon', $settings->design);
        $this->assertSame('blush', $settings->theme_preset);
        $this->assertNull($settings->primary_color);
        $this->assertNull($settings->accent_color);
    }

    public function test_super_admin_can_send_announcement_and_tenant_sees_it_in_notifications(): void
    {
        $admin = User::factory()->admin()->create(['tenant_id' => $this->tenant->id]);

        $response = $this->actingAs($this->superAdmin())
            ->postJson('/api/v1/platform/announcements', [
                'title' => 'Mantenimiento programado',
                'body' => 'El sistema estará en mantenimiento esta noche.',
                'level' => 'warning',
            ])
            ->assertCreated()
            ->assertJsonPath('data.audience', 'all')
            ->assertJsonPath('data.level', 'warning');

        $announcementId = $response->json('data.id');
        app(TenantContext::class)->set($this->tenant);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/notifications')
            ->assertOk()
            ->assertJsonPath('data.unread_announcements_count', 1)
            ->assertJsonPath('data.announcements.0.id', $announcementId)
            ->assertJsonPath('data.announcements.0.is_read', false);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/notifications/announcements/read', ['ids' => [$announcementId]])
            ->assertOk()
            ->assertJsonPath('data.unread_count', 0);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/notifications')
            ->assertJsonPath('data.announcements.0.is_read', true);
    }

    public function test_targeted_announcement_only_reaches_its_tenant(): void
    {
        $other = Tenant::factory()->create(['name' => 'Otro Negocio']);
        $mainAdmin = User::factory()->admin()->create(['tenant_id' => $this->tenant->id]);
        $otherAdmin = User::factory()->admin()->create(['tenant_id' => $other->id]);

        $this->actingAs($this->superAdmin())
            ->postJson('/api/v1/platform/announcements', [
                'title' => 'Solo para Otro Negocio',
                'body' => 'Aviso exclusivo.',
                'level' => 'info',
                'tenant_id' => $other->id,
            ])
            ->assertCreated()
            ->assertJsonPath('data.audience', 'tenant')
            ->assertJsonPath('data.tenant.id', $other->id);

        app(TenantContext::class)->set($this->tenant);

        $this->actingAs($mainAdmin)
            ->getJson('/api/v1/admin/notifications')
            ->assertJsonPath('data.unread_announcements_count', 0)
            ->assertJsonCount(0, 'data.announcements');

        app(TenantContext::class)->set($other);

        $this->actingAs($otherAdmin)
            ->getJson('/api/v1/admin/notifications')
            ->assertJsonPath('data.unread_announcements_count', 1)
            ->assertJsonPath('data.announcements.0.title', 'Solo para Otro Negocio');
    }

    public function test_super_admin_can_suspend_a_tenant(): void
    {
        $tenant = Tenant::factory()->create(['slug' => 'suspender']);

        $this->actingAs($this->superAdmin())
            ->putJson('/api/v1/platform/tenants/'.$tenant->id, [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'status' => 'suspended',
                'plan' => $tenant->plan,
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'suspended');
    }

    public function test_super_admin_can_save_billing_amount_and_generate_a4_and_ticket_receipts(): void
    {
        $superAdmin = $this->superAdmin();
        $tenant = Tenant::factory()->create(['slug' => 'cobro-demo', 'plan' => 'pro']);

        $this->actingAs($superAdmin)
            ->putJson('/api/v1/platform/tenants/'.$tenant->id, [
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'status' => 'active',
                'plan' => 'pro',
                'billing_amount' => 149.5,
                'billing_currency' => 'S/',
            ])
            ->assertOk()
            ->assertJsonPath('data.billing_amount', 149.5)
            ->assertJsonPath('data.billing_currency', 'S/');

        $a4Response = $this->actingAs($superAdmin)
            ->get('/api/v1/platform/tenants/'.$tenant->id.'/receipt?format=a4&inline=1&period=Diciembre+2026&payment_method=Yape');

        $a4Response->assertOk();
        $a4Response->assertHeader('content-type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-', (string) $a4Response->getContent());

        $ticketResponse = $this->actingAs($superAdmin)
            ->get('/api/v1/platform/tenants/'.$tenant->id.'/receipt?format=ticket&inline=1&amount=150');

        $ticketResponse->assertOk();
        $ticketResponse->assertHeader('content-type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-', (string) $ticketResponse->getContent());

        $tenantAdmin = User::factory()->admin()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($tenantAdmin)
            ->get('/api/v1/platform/tenants/'.$tenant->id.'/receipt?format=a4')
            ->assertForbidden();
    }

    public function test_new_tenant_is_provisioned_with_default_services_and_landing_content(): void
    {
        $response = $this->actingAs($this->superAdmin())
            ->postJson('/api/v1/platform/tenants', [
                'name' => 'Estudio Bento',
                'slug' => 'estudio-bento',
                'status' => 'active',
                'plan' => 'pro',
                'design' => 'bento',
                'admin_name' => 'Admin Bento',
                'admin_email' => 'admin@bento.test',
                'admin_password' => 'secret1234',
            ])
            ->assertCreated();

        $tenantId = $response->json('data.id');

        $this->assertGreaterThanOrEqual(
            4,
            Service::withoutGlobalScopes()->where('tenant_id', $tenantId)->where('is_active', true)->count()
        );
        $this->assertGreaterThanOrEqual(
            4,
            NavLink::withoutGlobalScopes()->where('tenant_id', $tenantId)->where('is_active', true)->count()
        );
        $this->assertGreaterThanOrEqual(
            4,
            PortfolioItem::withoutGlobalScopes()->where('tenant_id', $tenantId)->where('is_active', true)->count()
        );
    }
}
