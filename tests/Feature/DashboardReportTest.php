<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_requires_admin(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
        $this->actingAs(User::factory()->create())->getJson('/api/v1/admin/dashboard')->assertForbidden();
    }

    public function test_dashboard_computes_kpis_and_breakdowns(): void
    {
        $service = Service::factory()->create(['name' => 'Skin fade', 'price' => 30]);

        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_phone' => '600',
            'starts_at' => now()->subDays(2)->setTime(11, 0),
            'ends_at' => now()->subDays(2)->setTime(12, 0),
            'status' => BookingStatus::Completed,
        ]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_phone' => '601',
            'starts_at' => now()->subDays(3)->setTime(11, 0),
            'ends_at' => now()->subDays(3)->setTime(12, 0),
            'status' => BookingStatus::Confirmed,
        ]);
        Booking::factory()->cancelled()->create([
            'service_id' => $service->id,
            'customer_phone' => '602',
            'starts_at' => now()->subDays(4)->setTime(15, 0),
            'ends_at' => now()->subDays(4)->setTime(16, 0),
        ]);

        $response = $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/dashboard?days=30')
            ->assertOk();

        $response->assertJsonPath('data.kpis.bookings.value', 2);
        $response->assertJsonPath('data.kpis.revenue.value', 60);
        $response->assertJsonPath('data.kpis.average_ticket.value', 30);
        $response->assertJsonPath('data.kpis.cancellation_rate.value', 33.3);
        $response->assertJsonPath('data.kpis.customers.value', 2);
        $response->assertJsonPath('data.top_services.0.name', 'Skin fade');
        $response->assertJsonCount(30, 'data.series');
    }

    public function test_dashboard_rejects_unsupported_periods(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/dashboard?days=15')
            ->assertUnprocessable();
    }

    public function test_bookings_can_be_exported_as_csv(): void
    {
        Booking::factory()->create(['customer_name' => 'Marco Ruiz']);

        $response = $this->actingAs(User::factory()->admin()->create())
            ->get('/api/v1/admin/reports/bookings.csv');

        $response->assertOk();
        $this->assertStringContainsString('Marco Ruiz', $response->streamedContent());
    }

    public function test_backend_generates_real_pdf_report_for_admin(): void
    {
        $service = Service::factory()->create(['name' => 'Corte clásico', 'price' => 28]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'customer_name' => 'Luis Paredes',
            'starts_at' => now()->subDay(),
            'ends_at' => now()->subDay()->addMinutes(45),
            'status' => BookingStatus::Completed,
        ]);

        $response = $this->actingAs(User::factory()->admin()->create())
            ->get('/api/v1/admin/reports/pdf');

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-', $response->getContent());
    }

    public function test_report_summary_endpoint_returns_highlights(): void
    {
        $service = Service::factory()->create(['name' => 'Skin fade', 'price' => 32]);
        Booking::factory()->create([
            'service_id' => $service->id,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->subDay()->addMinutes(50),
            'status' => BookingStatus::Completed,
        ]);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/v1/admin/reports/summary')
            ->assertOk()
            ->assertJsonPath('data.highlights.top_service_name', 'Skin fade');
    }
}
