<?php

namespace App\Http\Controllers\Platform;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CustomerResource;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Tenant;
use App\Services\CustomerLoyaltyService;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TenantDataController extends Controller
{
    public function customers(Tenant $tenant, Request $request, CustomerLoyaltyService $loyalty): JsonResponse
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'segment' => ['nullable', 'in:all,frequent,vip'],
        ]);

        return app(TenantContext::class)->run($tenant, function () use ($filters, $loyalty, $request): JsonResponse {
            $loyalty->syncUnlinkedBookings();

            ['threshold' => $threshold] = $loyalty->settingsThresholds();
            $search = trim((string) ($filters['q'] ?? ''));
            $segment = $filters['segment'] ?? 'all';
            $completedStatus = BookingStatus::Completed->value;
            $confirmedStatus = BookingStatus::Confirmed->value;

            $customers = Customer::query()
                ->select('customers.*')
                ->selectSub(
                    Booking::query()
                        ->selectRaw('COUNT(*)')
                        ->whereColumn('bookings.customer_id', 'customers.id')
                        ->where('bookings.status', $completedStatus),
                    'completed_visits_count'
                )
                ->selectSub(
                    Booking::query()
                        ->selectRaw('COUNT(*)')
                        ->whereColumn('bookings.customer_id', 'customers.id'),
                    'total_bookings_count'
                )
                ->selectSub(
                    Booking::query()
                        ->join('services', 'services.id', '=', 'bookings.service_id')
                        ->selectRaw('COALESCE(SUM(COALESCE(bookings.final_price, services.price)), 0)')
                        ->whereColumn('bookings.customer_id', 'customers.id')
                        ->whereIn('bookings.status', [$completedStatus, $confirmedStatus]),
                    'total_spent'
                )
                ->selectSub(
                    Booking::query()
                        ->selectRaw('MAX(bookings.starts_at)')
                        ->whereColumn('bookings.customer_id', 'customers.id')
                        ->where('bookings.status', $completedStatus),
                    'last_visit_at'
                )
                ->when($search !== '', function ($query) use ($search) {
                    $pattern = '%'.$search.'%';
                    $digits = preg_replace('/\D+/', '', $search) ?? '';

                    $query->where(function ($builder) use ($pattern, $digits) {
                        $builder
                            ->where('customers.name', 'like', $pattern)
                            ->orWhere('customers.phone', 'like', $pattern)
                            ->orWhere('customers.email', 'like', $pattern);

                        if ($digits !== '') {
                            $builder->orWhere('customers.phone_normalized', 'like', '%'.$digits.'%');
                        }
                    });
                })
                ->when($segment === 'vip', fn ($query) => $query->where('customers.is_vip', true))
                ->when($segment === 'frequent', function ($query) use ($completedStatus, $threshold) {
                    $query->whereRaw(
                        '(SELECT COUNT(*) FROM bookings WHERE bookings.customer_id = customers.id AND bookings.status = ?) >= ?',
                        [$completedStatus, $threshold]
                    );
                })
                ->orderByDesc('completed_visits_count')
                ->orderByDesc('total_spent')
                ->orderBy('customers.name')
                ->get()
                ->each(function (Customer $customer) use ($threshold): void {
                    $customer->setAttribute('loyalty_threshold', $threshold);
                });

            return CustomerResource::collection($customers)->toResponse($request);
        });
    }

    public function bookings(Tenant $tenant, Request $request): JsonResponse
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'status' => ['nullable', Rule::enum(BookingStatus::class)],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'per_page' => ['nullable', 'integer', 'in:10,15,25,50,100'],
        ]);

        $perPage = (int) ($filters['per_page'] ?? 25);

        return app(TenantContext::class)->run($tenant, function () use ($filters, $perPage, $request): JsonResponse {
            $search = trim((string) ($filters['q'] ?? ''));

            $bookings = Booking::query()
                ->with([
                    'service',
                    'customer' => fn ($query) => $query->withCount([
                        'bookings as completed_visits_count' => fn ($builder) => $builder->where('status', BookingStatus::Completed->value),
                    ]),
                ])
                ->when($search !== '', function ($query) use ($search) {
                    $pattern = '%'.$search.'%';
                    $idSearch = ltrim($search, '#');

                    $query->where(function ($builder) use ($pattern, $idSearch) {
                        $builder
                            ->where('customer_name', 'like', $pattern)
                            ->orWhere('customer_phone', 'like', $pattern)
                            ->orWhere('customer_email', 'like', $pattern)
                            ->orWhere('notes', 'like', $pattern);

                        if (strlen($idSearch) >= 4 && preg_match('/^[0-9a-zA-Z]+$/', $idSearch) === 1) {
                            $builder->orWhere('id', 'like', '%'.strtolower($idSearch));
                        }
                    });
                })
                ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
                ->when($filters['from'] ?? null, fn ($query, $from) => $query->whereDate('starts_at', '>=', $from))
                ->when($filters['to'] ?? null, fn ($query, $to) => $query->whereDate('starts_at', '<=', $to))
                ->orderByDesc('starts_at')
                ->paginate($perPage);

            return BookingResource::collection($bookings)->toResponse($request);
        });
    }
}
