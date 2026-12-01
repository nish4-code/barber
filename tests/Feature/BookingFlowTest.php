<?php

namespace Tests\Feature;

use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\BusinessHour;
use App\Models\Service;
use App\Models\ShopSetting;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingFlowTest extends TestCase
{
    use RefreshDatabase;

    private CarbonImmutable $openDay;

    protected function setUp(): void
    {
        parent::setUp();

        ShopSetting::factory()->create(['slot_interval_minutes' => 30]);
        BusinessHour::factory()->create(['day_of_week' => Carbon::WEDNESDAY, 'opens_at' => '10:00:00', 'closes_at' => '12:00:00']);
        BusinessHour::factory()->closed()->create(['day_of_week' => Carbon::SUNDAY]);

        $this->openDay = CarbonImmutable::now()->next(Carbon::WEDNESDAY)->startOfDay();
    }

    private function bookingPayload(Service $service, string $time, array $overrides = []): array
    {
        return array_merge([
            'service_id' => $service->id,
            'date' => $this->openDay->toDateString(),
            'time' => $time,
            'customer_name' => 'Marco Ruiz',
            'customer_phone' => '+34 600 11 22 33',
            'customer_email' => 'marco@example.com',
        ], $overrides);
    }

    public function test_availability_lists_slots_within_business_hours(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$this->openDay->toDateString())
            ->assertOk()
            ->assertJsonPath('data.slots', ['10:00', '10:30', '11:00']);
    }

    public function test_availability_is_empty_on_closed_days(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 30]);
        $closedDay = CarbonImmutable::now()->next(Carbon::SUNDAY);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$closedDay->toDateString())
            ->assertOk()
            ->assertJsonPath('data.slots', []);
    }

    public function test_availability_excludes_slots_overlapping_existing_bookings(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);
        Booking::factory()->confirmed()->create([
            'service_id' => $service->id,
            'starts_at' => $this->openDay->setTime(10, 0),
            'ends_at' => $this->openDay->setTime(11, 0),
        ]);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$this->openDay->toDateString())
            ->assertJsonPath('data.slots', ['11:00']);
    }

    public function test_cancelled_bookings_free_their_slot(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);
        Booking::factory()->cancelled()->create([
            'service_id' => $service->id,
            'starts_at' => $this->openDay->setTime(10, 0),
            'ends_at' => $this->openDay->setTime(11, 0),
        ]);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$this->openDay->toDateString())
            ->assertJsonPath('data.slots', ['10:00', '10:30', '11:00']);
    }

    public function test_customer_can_create_a_pending_booking(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '10:30'))
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.customer_name', 'Marco Ruiz');

        $this->assertDatabaseHas('bookings', ['service_id' => $service->id, 'customer_phone' => '+34 600 11 22 33']);
    }

    public function test_double_booking_the_same_slot_is_rejected(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '10:00'))->assertCreated();

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '10:30', ['customer_name' => 'Otra Persona']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('time');

        $this->assertDatabaseCount('bookings', 1);
    }

    public function test_booking_outside_business_hours_is_rejected(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '15:00'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('time');
    }

    public function test_booking_requires_customer_details(): void
    {
        $service = Service::factory()->create();

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '10:00', ['customer_name' => '', 'customer_phone' => '']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_name', 'customer_phone']);
    }

    public function test_inactive_service_cannot_be_booked(): void
    {
        $service = Service::factory()->inactive()->create();

        $this->postJson('/api/v1/bookings', $this->bookingPayload($service, '10:00'))->assertNotFound();
    }

    public function test_availability_respects_full_day_and_partial_blocked_slots(): void
    {
        $service = Service::factory()->create(['duration_minutes' => 60]);

        BlockedSlot::factory()->create([
            'date' => $this->openDay->toDateString(),
            'is_full_day' => false,
            'starts_at_time' => '10:30:00',
            'ends_at_time' => '11:30:00',
            'reason' => 'Almuerzo',
        ]);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$this->openDay->toDateString())
            ->assertOk()
            ->assertJsonPath('data.slots', []);

        BlockedSlot::query()->delete();
        BlockedSlot::factory()->create([
            'date' => $this->openDay->toDateString(),
            'is_full_day' => true,
            'reason' => 'Feriado',
        ]);

        $this->getJson('/api/v1/availability?service_id='.$service->id.'&date='.$this->openDay->toDateString())
            ->assertOk()
            ->assertJsonPath('data.slots', []);
    }
}
