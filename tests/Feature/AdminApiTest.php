<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    private function serviceData(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Corte premium',
            'detail' => 'Corte con toalla caliente',
            'duration_minutes' => 60,
            'price' => 35.5,
            'currency_symbol' => '€',
            'icon' => 'scissors',
            'is_featured' => false,
            'is_active' => true,
            'sort_order' => 1,
        ], $overrides);
    }

    public function test_guests_receive_unauthorized_on_admin_endpoints(): void
    {
        $this->getJson('/api/v1/admin/services')->assertUnauthorized();
    }

    public function test_non_admin_users_are_forbidden(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson('/api/v1/admin/services')
            ->assertForbidden();
    }

    public function test_admin_can_log_in_and_non_admin_cannot(): void
    {
        User::factory()->admin()->create(['email' => 'admin@example.com']);
        User::factory()->create(['email' => 'client@example.com']);

        $this->postJson('/api/v1/admin/login', ['email' => 'admin@example.com', 'password' => 'password'])
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@example.com');

        $this->postJson('/api/v1/admin/login', ['email' => 'client@example.com', 'password' => 'password'])
            ->assertUnprocessable();
    }

    public function test_admin_can_manage_services(): void
    {
        $admin = User::factory()->admin()->create();

        $created = $this->actingAs($admin)->postJson('/api/v1/admin/services', $this->serviceData());
        $created->assertCreated()->assertJsonPath('data.name', 'Corte premium');

        $serviceId = $created->json('data.id');

        $this->actingAs($admin)
            ->putJson("/api/v1/admin/services/{$serviceId}", $this->serviceData(['name' => 'Corte renovado']))
            ->assertOk()
            ->assertJsonPath('data.name', 'Corte renovado');

        $this->actingAs($admin)->deleteJson("/api/v1/admin/services/{$serviceId}")->assertNoContent();
        $this->assertDatabaseMissing('services', ['id' => $serviceId]);
    }

    public function test_service_validation_rejects_invalid_icon(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->postJson('/api/v1/admin/services', $this->serviceData(['icon' => 'rocket']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('icon');
    }

    public function test_service_with_bookings_cannot_be_deleted(): void
    {
        $service = Service::factory()->create();
        Booking::factory()->create(['service_id' => $service->id]);

        $this->actingAs(User::factory()->admin()->create())
            ->deleteJson("/api/v1/admin/services/{$service->id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('services', ['id' => $service->id]);
    }

    public function test_admin_can_update_shop_settings(): void
    {
        $settings = ShopSetting::factory()->create();
        $payload = collect($settings->toArray())->except(['id', 'created_at', 'updated_at'])->all();
        $payload['brand_full'] = 'NAVAJA NEGRA';

        $this->actingAs(User::factory()->admin()->create())
            ->putJson('/api/v1/admin/settings', $payload)
            ->assertOk()
            ->assertJsonPath('data.brand_full', 'NAVAJA NEGRA');

        $this->assertSame('NAVAJA NEGRA', $settings->fresh()->brand_full);
    }

    public function test_admin_can_update_booking_status(): void
    {
        $booking = Booking::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->putJson("/api/v1/admin/bookings/{$booking->id}", ['status' => 'confirmed'])
            ->assertOk()
            ->assertJsonPath('data.status', 'confirmed');
    }

    public function test_admin_can_upload_images_but_not_other_file_types(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/uploads', ['image' => UploadedFile::fake()->image('hero.jpg', 800, 600)])
            ->assertCreated();

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/uploads', ['image' => UploadedFile::fake()->create('script.pdf', 10, 'application/pdf')])
            ->assertUnprocessable();
    }

    public function test_admin_can_update_business_hours(): void
    {
        $hours = collect(range(0, 6))->map(fn (int $day) => [
            'day_of_week' => $day,
            'is_closed' => $day === 0,
            'opens_at' => $day === 0 ? null : '09:00',
            'closes_at' => $day === 0 ? null : '18:00',
        ])->all();

        $this->actingAs(User::factory()->admin()->create())
            ->putJson('/api/v1/admin/business-hours', ['hours' => $hours])
            ->assertOk();

        $this->assertDatabaseHas('business_hours', ['day_of_week' => 0, 'is_closed' => true]);
        $this->assertDatabaseHas('business_hours', ['day_of_week' => 3, 'is_closed' => false]);
    }
}
