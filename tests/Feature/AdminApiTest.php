<?php

namespace Tests\Feature;

use App\Mail\BookingRescheduledMail;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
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
            'currency_symbol' => 'S/',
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

    public function test_tenant_admin_cannot_change_the_landing_theme(): void
    {
        $settings = ShopSetting::factory()->create([
            'design' => 'barber',
            'theme_preset' => 'classic',
            'primary_color' => '#ff7a2e',
            'accent_color' => '#c4552f',
        ]);
        $payload = collect($settings->toArray())->except(['id', 'created_at', 'updated_at'])->all();
        $payload['theme_preset'] = 'noir';
        $payload['design'] = 'salon';
        $payload['primary_color'] = '#000000';
        $payload['accent_color'] = '#ffffff';

        $this->actingAs(User::factory()->admin()->create())
            ->putJson('/api/v1/admin/settings', $payload)
            ->assertOk();

        $settings->refresh();

        $this->assertSame('classic', $settings->theme_preset);
        $this->assertSame('barber', $settings->design);
        $this->assertSame('#ff7a2e', $settings->primary_color);
        $this->assertSame('#c4552f', $settings->accent_color);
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

    public function test_admin_can_search_bookings_and_services(): void
    {
        $service = Service::factory()->create(['name' => 'Barba real']);
        Booking::factory()->create(['service_id' => $service->id, 'customer_name' => 'Carlos Vega']);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/search?q=Barba')
            ->assertOk()
            ->assertJsonPath('data.services.0.name', 'Barba real')
            ->assertJsonPath('data.bookings.0.customer_name', 'Carlos Vega');
    }

    public function test_admin_can_fetch_notifications(): void
    {
        $booking = Booking::factory()->create(['customer_name' => 'Diego Salas']);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/notifications')
            ->assertOk()
            ->assertJsonPath('data.pending_count', 1)
            ->assertJsonPath('data.latest_id', $booking->id)
            ->assertJsonPath('data.items.0.customer_name', 'Diego Salas');
    }

    public function test_admin_can_reschedule_booking_and_optionally_notify_by_email(): void
    {
        Mail::fake();
        ShopSetting::factory()->create();
        $service = Service::factory()->create(['duration_minutes' => 45]);
        $booking = Booking::factory()->create([
            'service_id' => $service->id,
            'customer_email' => 'cliente@example.com',
            'starts_at' => now()->addDays(2)->setTime(11, 0),
            'ends_at' => now()->addDays(2)->setTime(11, 45),
        ]);

        $newDate = now()->addDays(3)->format('Y-m-d');

        $this->actingAs(User::factory()->admin()->create())
            ->putJson("/api/v1/admin/bookings/{$booking->id}", [
                'status' => 'confirmed',
                'date' => $newDate,
                'time' => '15:30',
                'notify_email' => true,
            ])
            ->assertOk()
            ->assertJsonPath('meta.email_sent', true);

        Mail::assertSent(BookingRescheduledMail::class, fn (BookingRescheduledMail $mail) => $mail->hasTo('cliente@example.com'));
    }

    public function test_rescheduling_without_notify_email_does_not_send_mail(): void
    {
        Mail::fake();
        $service = Service::factory()->create(['duration_minutes' => 45]);
        $booking = Booking::factory()->create([
            'service_id' => $service->id,
            'customer_email' => 'cliente@example.com',
            'starts_at' => now()->addDays(2)->setTime(11, 0),
            'ends_at' => now()->addDays(2)->setTime(11, 45),
        ]);

        $this->actingAs(User::factory()->admin()->create())
            ->putJson("/api/v1/admin/bookings/{$booking->id}", [
                'status' => 'confirmed',
                'date' => now()->addDays(4)->format('Y-m-d'),
                'time' => '16:00',
                'notify_email' => false,
            ])
            ->assertOk()
            ->assertJsonPath('meta.email_sent', false);

        Mail::assertNothingSent();
    }

    public function test_admin_can_update_profile_and_password(): void
    {
        $admin = User::factory()->admin()->create(['email' => 'old@example.com']);

        $this->actingAs($admin)
            ->putJson('/api/v1/admin/profile', [
                'name' => 'Barbero Jefe',
                'email' => 'new@example.com',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Barbero Jefe')
            ->assertJsonPath('data.email', 'new@example.com');

        $this->actingAs($admin)
            ->putJson('/api/v1/admin/profile/password', [
                'current_password' => 'wrong-password',
                'password' => 'newsecret123',
                'password_confirmation' => 'newsecret123',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->actingAs($admin)
            ->putJson('/api/v1/admin/profile/password', [
                'current_password' => 'password',
                'password' => 'newsecret123',
                'password_confirmation' => 'newsecret123',
            ])
            ->assertNoContent();
    }

    public function test_bookings_are_ordered_from_nearest_upcoming_then_recent_past(): void
    {
        $service = Service::factory()->create();

        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_name' => 'Futuro lejano',
            'starts_at' => now()->addDays(5),
            'ends_at' => now()->addDays(5)->addMinutes(30),
        ]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_name' => 'Próxima cita',
            'starts_at' => now()->addHours(2),
            'ends_at' => now()->addHours(2)->addMinutes(30),
        ]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_name' => 'Pasado reciente',
            'starts_at' => now()->subHours(3),
            'ends_at' => now()->subHours(2),
        ]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_name' => 'Pasado antiguo',
            'starts_at' => now()->subDays(4),
            'ends_at' => now()->subDays(4)->addMinutes(30),
        ]);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/bookings')
            ->assertOk()
            ->assertJsonPath('data.0.customer_name', 'Próxima cita')
            ->assertJsonPath('data.1.customer_name', 'Futuro lejano')
            ->assertJsonPath('data.2.customer_name', 'Pasado reciente')
            ->assertJsonPath('data.3.customer_name', 'Pasado antiguo');
    }

    public function test_bookings_can_be_filtered_by_search_service_and_scope(): void
    {
        $fade = Service::factory()->create(['name' => 'Skin fade']);
        $beard = Service::factory()->create(['name' => 'Barba clásica']);

        Booking::factory()->create([
            'service_id' => $fade->id,
            'customer_name' => 'Mateo Quintero',
            'customer_phone' => '987654321',
            'starts_at' => now()->addHours(3),
            'ends_at' => now()->addHours(4),
        ]);
        Booking::factory()->create([
            'service_id' => $beard->id,
            'customer_name' => 'Jorge Luna',
            'customer_phone' => '911222333',
            'starts_at' => now()->subDays(2),
            'ends_at' => now()->subDays(2)->addMinutes(30),
        ]);

        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/bookings?q=987654')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customer_name', 'Mateo Quintero');

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/bookings?service_id='.$beard->id.'&scope=past')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customer_name', 'Jorge Luna');
    }

    public function test_admin_can_create_manual_booking_and_view_calendar_and_manage_blocked_slots(): void
    {
        $admin = User::factory()->admin()->create();
        $service = Service::factory()->create(['duration_minutes' => 30]);
        $date = now()->addDays(2)->format('Y-m-d');

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/bookings', [
                'service_id' => $service->id,
                'date' => $date,
                'time' => '11:00',
                'customer_name' => 'Walk In Client',
                'customer_phone' => '999888777',
                'status' => 'confirmed',
            ])
            ->assertCreated()
            ->assertJsonPath('data.customer_name', 'Walk In Client');

        $block = $this->actingAs($admin)
            ->postJson('/api/v1/admin/blocked-slots', [
                'date' => $date,
                'is_full_day' => false,
                'starts_at_time' => '13:00',
                'ends_at_time' => '14:00',
                'reason' => 'Almuerzo',
            ])
            ->assertCreated();

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/calendar?from={$date}&to={$date}")
            ->assertOk()
            ->assertJsonCount(1, 'data.bookings')
            ->assertJsonCount(1, 'data.blocked_slots');

        $this->actingAs($admin)
            ->deleteJson('/api/v1/admin/blocked-slots/'.$block->json('data.id'))
            ->assertNoContent();
    }

    public function test_admin_cannot_create_manual_booking_in_the_past(): void
    {
        $admin = User::factory()->admin()->create();
        $service = Service::factory()->create(['duration_minutes' => 30]);
        $past = now()->subHours(2);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/bookings', [
                'service_id' => $service->id,
                'date' => $past->format('Y-m-d'),
                'time' => $past->format('H:i'),
                'customer_name' => 'Cliente Pasado',
                'customer_phone' => '999000111',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('time');
    }
}
