<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\BusinessHour;
use App\Models\Customer;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomerLoyaltyTest extends TestCase
{
    use RefreshDatabase;

    private function seedOpenSchedule(): array
    {
        ShopSetting::factory()->create([
            'loyalty_visits_threshold' => 3,
            'loyalty_discount_percent' => 15,
        ]);

        for ($day = 0; $day <= 6; $day++) {
            BusinessHour::query()->create([
                'day_of_week' => $day,
                'opens_at' => '09:00',
                'closes_at' => '20:00',
                'is_closed' => false,
            ]);
        }

        $service = Service::factory()->create([
            'price' => 100,
            'duration_minutes' => 30,
            'is_active' => true,
        ]);

        return [$service];
    }

    public function test_loyalty_check_counts_only_completed_visits_and_applies_automatic_discount_on_booking(): void
    {
        [$service] = $this->seedOpenSchedule();

        $customer = Customer::factory()->create([
            'name' => 'Valeria Rojas',
            'phone' => '+51 987 111 222',
            'phone_normalized' => '51987111222',
        ]);

        for ($index = 1; $index <= 3; $index++) {
            Booking::factory()->create([
                'service_id' => $service->id,
                'customer_id' => $customer->id,
                'customer_name' => $customer->name,
                'customer_phone' => $customer->phone,
                'status' => BookingStatus::Completed,
                'starts_at' => CarbonImmutable::now()->subDays($index + 1)->setTime(10, 0),
                'ends_at' => CarbonImmutable::now()->subDays($index + 1)->setTime(10, 30),
            ]);
        }

        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_id' => $customer->id,
            'customer_name' => $customer->name,
            'customer_phone' => $customer->phone,
            'status' => BookingStatus::Cancelled,
            'starts_at' => CarbonImmutable::now()->subDays(10)->setTime(11, 0),
            'ends_at' => CarbonImmutable::now()->subDays(10)->setTime(11, 30),
        ]);

        $this->getJson('/api/v1/loyalty/check?phone=%2B51%20987-111-222')
            ->assertOk()
            ->assertJsonPath('data.completed_visits', 3)
            ->assertJsonPath('data.is_frequent', true)
            ->assertJsonPath('data.qualifies_for_discount', true)
            ->assertJsonPath('data.discount_percent', 15);

        $tomorrow = CarbonImmutable::tomorrow()->format('Y-m-d');

        $this->postJson('/api/v1/bookings', [
            'service_id' => $service->id,
            'date' => $tomorrow,
            'time' => '11:00',
            'customer_name' => 'Valeria Rojas',
            'customer_phone' => '+51 987 111 222',
            'customer_email' => 'valeria@example.com',
        ])
            ->assertCreated()
            ->assertJsonPath('data.discount_percent', 15)
            ->assertJsonPath('data.final_price', 85);
    }

    public function test_admin_can_manage_vip_customers_and_apply_manual_discounts(): void
    {
        [$service] = $this->seedOpenSchedule();
        $admin = User::factory()->create(['is_admin' => true]);
        $customer = Customer::factory()->create(['name' => 'Camila Paredes', 'is_vip' => false]);

        $this->actingAs($admin)
            ->putJson("/api/v1/admin/customers/{$customer->id}", [
                'name' => 'Camila Paredes',
                'phone' => $customer->phone,
                'email' => $customer->email,
                'notes' => 'Prefiere tinte sin amoniaco',
                'is_vip' => true,
            ])
            ->assertOk()
            ->assertJsonPath('data.is_vip', true);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/customers?segment=vip')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $tomorrow = CarbonImmutable::tomorrow()->format('Y-m-d');

        $response = $this->actingAs($admin)
            ->postJson('/api/v1/admin/bookings', [
                'service_id' => $service->id,
                'date' => $tomorrow,
                'time' => '14:00',
                'customer_name' => $customer->name,
                'customer_phone' => $customer->phone,
                'discount_percent' => 25,
                'discount_reason' => 'Cumpleaños',
            ])
            ->assertCreated()
            ->assertJsonPath('data.discount_percent', 25)
            ->assertJsonPath('data.final_price', 75);

        $bookingId = $response->json('data.id');

        $this->actingAs($admin)
            ->putJson("/api/v1/admin/bookings/{$bookingId}", [
                'status' => BookingStatus::Confirmed->value,
                'discount_percent' => 50,
                'discount_reason' => 'Cortesía especial',
            ])
            ->assertOk()
            ->assertJsonPath('data.discount_percent', 50)
            ->assertJsonPath('data.final_price', 50);

        $this->actingAs($admin)
            ->putJson("/api/v1/admin/bookings/{$bookingId}", [
                'status' => BookingStatus::Confirmed->value,
                'discount_percent' => 0,
                'discount_amount' => 10,
                'discount_reason' => 'Descuento fijo 10 soles',
            ])
            ->assertOk()
            ->assertJsonPath('data.discount_percent', 0)
            ->assertJsonPath('data.discount_amount', 10)
            ->assertJsonPath('data.final_price', 90);
    }
}
