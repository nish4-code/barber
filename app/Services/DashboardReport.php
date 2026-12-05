<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class DashboardReport
{
    public function build(int $days): array
    {
        $today = CarbonImmutable::today();
        $from = $today->subDays($days - 1)->startOfDay();
        $to = $today->endOfDay();

        return $this->buildRange($from, $to);
    }

    public function buildRange(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $start = $from->startOfDay();
        $end = $to->endOfDay();
        $days = max(1, (int) $start->diffInDays($end) + 1);
        $previousFrom = $start->subDays($days);
        $previousTo = $start->subSecond();

        $current = $this->bookingsBetween($start, $end);
        $previous = $this->bookingsBetween($previousFrom, $previousTo);

        $currentMetrics = $this->metrics($current);
        $previousMetrics = $this->metrics($previous);
        $topServices = $this->topServices($current);
        $byWeekday = $this->byWeekday($current);
        $byHour = $this->byHour($current);

        return [
            'period' => [
                'days' => $days,
                'from' => $start->toDateString(),
                'to' => $end->toDateString(),
            ],
            'kpis' => [
                'bookings' => $this->kpi($currentMetrics['bookings'], $previousMetrics['bookings']),
                'revenue' => $this->kpi($currentMetrics['revenue'], $previousMetrics['revenue']),
                'average_ticket' => $this->kpi($currentMetrics['average_ticket'], $previousMetrics['average_ticket']),
                'cancellation_rate' => $this->kpi($currentMetrics['cancellation_rate'], $previousMetrics['cancellation_rate']),
                'customers' => $this->kpi($currentMetrics['customers'], $previousMetrics['customers']),
            ],
            'today_count' => $this->activeCount(Booking::query()->whereDate('starts_at', CarbonImmutable::today()->toDateString())),
            'pending_count' => Booking::query()->where('status', BookingStatus::Pending->value)->count(),
            'upcoming_count' => $this->activeCount(Booking::query()->where('starts_at', '>=', now())),
            'series' => $this->series($current, $start, $days),
            'top_services' => $topServices,
            'status_breakdown' => $this->statusBreakdown($current),
            'by_weekday' => $byWeekday,
            'by_hour' => $byHour,
            'top_customers' => $this->topCustomers($current),
            'upcoming' => $this->upcoming(),
            'highlights' => $this->highlights($currentMetrics, $topServices, $byWeekday, $byHour),
            'bookings_detail' => $current
                ->sortByDesc('starts_at')
                ->take(100)
                ->map(fn (Booking $booking) => [
                    'id' => $booking->id,
                    'customer_name' => $booking->customer_name,
                    'customer_phone' => $booking->customer_phone,
                    'service_name' => $booking->service->name,
                    'price' => (float) ($booking->final_price ?? $booking->service->price),
                    'starts_at' => $booking->starts_at->toIso8601String(),
                    'status' => $booking->status->value,
                    'notes' => $booking->notes,
                ])
                ->values()
                ->all(),
        ];
    }

    private function highlights(array $metrics, array $topServices, array $byWeekday, array $byHour): array
    {
        $weekdayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        $bestDay = collect($byWeekday)->sortByDesc('bookings')->first();
        $bestHour = collect($byHour)->sortByDesc('bookings')->first();
        $topService = $topServices[0] ?? null;

        return [
            'top_service_name' => $topService['name'] ?? null,
            'top_service_bookings' => $topService['bookings'] ?? 0,
            'top_service_revenue' => $topService['revenue'] ?? 0,
            'busiest_day' => ($bestDay && $bestDay['bookings'] > 0) ? $weekdayNames[$bestDay['day_of_week']] : null,
            'busiest_day_bookings' => $bestDay['bookings'] ?? 0,
            'busiest_hour' => ($bestHour && $bestHour['bookings'] > 0) ? $bestHour['hour'] : null,
            'busiest_hour_bookings' => $bestHour['bookings'] ?? 0,
            'cancelled_rate' => $metrics['cancellation_rate'],
        ];
    }

    private function bookingsBetween(CarbonImmutable $from, CarbonImmutable $to): Collection
    {
        return Booking::query()
            ->with('service')
            ->whereBetween('starts_at', [$from, $to])
            ->get();
    }

    private function activeCount($query): int
    {
        return $query->whereIn('status', $this->activeStatuses())->count();
    }

    private function activeStatuses(): array
    {
        return [BookingStatus::Pending->value, BookingStatus::Confirmed->value, BookingStatus::Completed->value];
    }

    private function isActive(Booking $booking): bool
    {
        return $booking->status !== BookingStatus::Cancelled;
    }

    private function isRevenue(Booking $booking): bool
    {
        return in_array($booking->status, [BookingStatus::Confirmed, BookingStatus::Completed], true);
    }

    private function metrics(Collection $bookings): array
    {
        $active = $bookings->filter(fn (Booking $booking) => $this->isActive($booking));
        $revenueBookings = $bookings->filter(fn (Booking $booking) => $this->isRevenue($booking));
        $revenue = round((float) $revenueBookings->sum(fn (Booking $booking) => (float) ($booking->final_price ?? $booking->service->price)), 2);
        $cancelled = $bookings->count() - $active->count();

        return [
            'bookings' => $active->count(),
            'revenue' => $revenue,
            'average_ticket' => $revenueBookings->count() > 0 ? round($revenue / $revenueBookings->count(), 2) : 0,
            'cancellation_rate' => $bookings->count() > 0 ? round($cancelled / $bookings->count() * 100, 1) : 0,
            'customers' => $active->pluck('customer_phone')->unique()->count(),
        ];
    }

    private function kpi(float|int $value, float|int $previous): array
    {
        return [
            'value' => $value,
            'previous' => $previous,
            'change_percent' => $previous > 0 ? round(($value - $previous) / $previous * 100, 1) : null,
        ];
    }

    private function series(Collection $bookings, CarbonImmutable $from, int $days): array
    {
        $byDate = $bookings->groupBy(fn (Booking $booking) => $booking->starts_at->toDateString());

        return collect(range(0, $days - 1))->map(function (int $offset) use ($from, $byDate) {
            $date = $from->addDays($offset)->toDateString();
            $dayBookings = $byDate->get($date, collect());

            return [
                'date' => $date,
                'bookings' => $dayBookings->filter(fn (Booking $booking) => $this->isActive($booking))->count(),
                'revenue' => round((float) $dayBookings
                    ->filter(fn (Booking $booking) => $this->isRevenue($booking))
                    ->sum(fn (Booking $booking) => (float) ($booking->final_price ?? $booking->service->price)), 2),
            ];
        })->all();
    }

    private function topServices(Collection $bookings): array
    {
        return $bookings
            ->filter(fn (Booking $booking) => $this->isActive($booking))
            ->groupBy('service_id')
            ->map(fn (Collection $group) => [
                'name' => $group->first()->service->name,
                'bookings' => $group->count(),
                'revenue' => round((float) $group
                    ->filter(fn (Booking $booking) => $this->isRevenue($booking))
                    ->sum(fn (Booking $booking) => (float) ($booking->final_price ?? $booking->service->price)), 2),
            ])
            ->sortByDesc('bookings')
            ->take(5)
            ->values()
            ->all();
    }

    private function statusBreakdown(Collection $bookings): array
    {
        return collect(BookingStatus::cases())->map(fn (BookingStatus $status) => [
            'status' => $status->value,
            'count' => $bookings->filter(fn (Booking $booking) => $booking->status === $status)->count(),
        ])->all();
    }

    private function byWeekday(Collection $bookings): array
    {
        $active = $bookings->filter(fn (Booking $booking) => $this->isActive($booking));

        return collect([1, 2, 3, 4, 5, 6, 0])->map(fn (int $dayOfWeek) => [
            'day_of_week' => $dayOfWeek,
            'bookings' => $active->filter(fn (Booking $booking) => $booking->starts_at->dayOfWeek === $dayOfWeek)->count(),
        ])->all();
    }

    private function byHour(Collection $bookings): array
    {
        $active = $bookings->filter(fn (Booking $booking) => $this->isActive($booking));
        $hours = $active->map(fn (Booking $booking) => $booking->starts_at->hour);

        if ($hours->isEmpty()) {
            return [];
        }

        return collect(range($hours->min(), $hours->max()))->map(fn (int $hour) => [
            'hour' => sprintf('%02d:00', $hour),
            'bookings' => $hours->filter(fn (int $bookingHour) => $bookingHour === $hour)->count(),
        ])->all();
    }

    private function topCustomers(Collection $bookings): array
    {
        return $bookings
            ->filter(fn (Booking $booking) => $this->isActive($booking))
            ->groupBy('customer_phone')
            ->map(fn (Collection $group) => [
                'name' => $group->sortByDesc('starts_at')->first()->customer_name,
                'phone' => $group->first()->customer_phone,
                'visits' => $group->count(),
                'spent' => round((float) $group
                    ->filter(fn (Booking $booking) => $this->isRevenue($booking))
                    ->sum(fn (Booking $booking) => (float) ($booking->final_price ?? $booking->service->price)), 2),
            ])
            ->sortByDesc('visits')
            ->take(5)
            ->values()
            ->all();
    }

    private function upcoming(): array
    {
        return Booking::query()
            ->with('service')
            ->whereIn('status', [BookingStatus::Pending->value, BookingStatus::Confirmed->value])
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->limit(6)
            ->get()
            ->map(fn (Booking $booking) => [
                'id' => $booking->id,
                'customer_name' => $booking->customer_name,
                'service_name' => $booking->service->name,
                'starts_at' => $booking->starts_at->toIso8601String(),
                'status' => $booking->status->value,
            ])
            ->all();
    }
}
