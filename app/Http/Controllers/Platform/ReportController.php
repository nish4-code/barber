<?php

namespace App\Http\Controllers\Platform;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Service;
use App\Models\Tenant;
use App\Models\User;
use App\Services\DashboardReport;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function summary(Request $request, DashboardReport $report): JsonResponse
    {
        [$from, $to] = $this->resolveRange($request);

        return response()->json([
            'data' => [
                'report' => $report->buildRange($from, $to),
                'tenants' => $this->tenantBreakdown($from, $to),
            ],
        ]);
    }

    public function tenantSummary(Request $request, Tenant $tenant, DashboardReport $report): JsonResponse
    {
        [$from, $to] = $this->resolveRange($request);

        $data = app(TenantContext::class)->run($tenant, fn () => $report->buildRange($from, $to));

        return response()->json([
            'data' => [
                'tenant' => [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'slug' => $tenant->slug,
                    'status' => $tenant->status->value,
                    'status_label' => $tenant->status->label(),
                ],
                'report' => $data,
            ],
        ]);
    }

    public function bookingsCsv(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'tenant' => ['nullable', 'string', 'exists:tenants,id'],
        ]);

        $query = Booking::withoutGlobalScopes()
            ->with(['service', 'tenant'])
            ->when($validated['from'] ?? null, fn ($query, $from) => $query->whereDate('starts_at', '>=', $from))
            ->when($validated['to'] ?? null, fn ($query, $to) => $query->whereDate('starts_at', '<=', $to))
            ->when($validated['tenant'] ?? null, fn ($query, $tenant) => $query->where('tenant_id', $tenant))
            ->orderBy('starts_at');

        return response()->streamDownload(function () use ($query): void {
            $output = fopen('php://output', 'w');
            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, ['Negocio', 'ID', 'Fecha', 'Hora', 'Cliente', 'Telefono', 'Correo', 'Servicio', 'Precio', 'Estado', 'Observaciones']);

            $query->chunk(200, function ($chunk) use ($output): void {
                foreach ($chunk as $booking) {
                    fputcsv($output, [
                        $booking->tenant?->name,
                        strtoupper(substr((string) $booking->id, -6)),
                        $booking->starts_at->format('Y-m-d'),
                        $booking->starts_at->format('H:i'),
                        $booking->customer_name,
                        $booking->customer_phone,
                        $booking->customer_email,
                        $booking->service?->name,
                        $booking->final_price ?? $booking->service?->price,
                        $booking->status->value,
                        $booking->notes,
                    ]);
                }
            });

            fclose($output);
        }, 'reservas-plataforma-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function tenantBreakdown(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $bookingStats = Booking::withoutGlobalScopes()
            ->leftJoin('services', 'services.id', '=', 'bookings.service_id')
            ->select('bookings.tenant_id')
            ->selectRaw('COUNT(*) as total_bookings')
            ->selectRaw(
                'SUM(CASE WHEN bookings.status IN (?, ?) THEN COALESCE(bookings.final_price, services.price) ELSE 0 END) as revenue',
                [BookingStatus::Confirmed->value, BookingStatus::Completed->value]
            )
            ->selectRaw(
                'COUNT(DISTINCT CASE WHEN bookings.status != ? THEN bookings.customer_phone END) as period_customers',
                [BookingStatus::Cancelled->value]
            )
            ->whereBetween('bookings.starts_at', [$from, $to])
            ->groupBy('bookings.tenant_id')
            ->get()
            ->keyBy('tenant_id');

        $totalCustomers = Customer::withoutGlobalScopes()
            ->select('tenant_id')
            ->selectRaw('COUNT(*) as aggregate')
            ->groupBy('tenant_id')
            ->pluck('aggregate', 'tenant_id');

        $totalServices = Service::withoutGlobalScopes()
            ->select('tenant_id')
            ->selectRaw('COUNT(*) as aggregate')
            ->groupBy('tenant_id')
            ->pluck('aggregate', 'tenant_id');

        $totalUsers = User::withoutGlobalScopes()
            ->whereNotNull('tenant_id')
            ->select('tenant_id')
            ->selectRaw('COUNT(*) as aggregate')
            ->groupBy('tenant_id')
            ->pluck('aggregate', 'tenant_id');

        return Tenant::query()
            ->orderBy('name')
            ->get()
            ->map(function (Tenant $tenant) use ($bookingStats, $totalCustomers, $totalServices, $totalUsers): array {
                $stats = $bookingStats->get($tenant->id);

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'slug' => $tenant->slug,
                    'status' => $tenant->status->value,
                    'status_label' => $tenant->status->label(),
                    'plan' => $tenant->plan,
                    'bookings' => (int) ($stats->total_bookings ?? 0),
                    'revenue' => round((float) ($stats->revenue ?? 0), 2),
                    'customers_in_period' => (int) ($stats->period_customers ?? 0),
                    'total_customers' => (int) ($totalCustomers[$tenant->id] ?? 0),
                    'services_count' => (int) ($totalServices[$tenant->id] ?? 0),
                    'users_count' => (int) ($totalUsers[$tenant->id] ?? 0),
                ];
            })
            ->all();
    }

    private function resolveRange(Request $request): array
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $to = isset($validated['to'])
            ? CarbonImmutable::parse($validated['to'])->endOfDay()
            : CarbonImmutable::today()->endOfDay();

        $from = isset($validated['from'])
            ? CarbonImmutable::parse($validated['from'])->startOfDay()
            : $to->subDays(29)->startOfDay();

        return [$from, $to];
    }
}
