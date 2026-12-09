<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CustomerResource;
use App\Models\Booking;
use App\Models\Customer;
use App\Services\CustomerLoyaltyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    public function index(Request $request, CustomerLoyaltyService $loyalty): AnonymousResourceCollection
    {
        $loyalty->syncUnlinkedBookings();

        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'segment' => ['nullable', 'in:all,frequent,vip'],
        ]);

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

        return CustomerResource::collection($customers);
    }

    public function show(Customer $customer, CustomerLoyaltyService $loyalty): JsonResponse
    {
        ['threshold' => $threshold] = $loyalty->settingsThresholds();
        $completedVisits = $loyalty->completedVisitsCount($customer);
        $bookings = $customer->bookings()
            ->with(['service', 'customer'])
            ->orderByDesc('starts_at')
            ->limit(30)
            ->get();

        $totalSpent = (float) DB::table('bookings')
            ->join('services', 'services.id', '=', 'bookings.service_id')
            ->where('bookings.customer_id', $customer->id)
            ->whereIn('bookings.status', [BookingStatus::Completed->value, BookingStatus::Confirmed->value])
            ->sum(DB::raw('COALESCE(bookings.final_price, services.price)'));

        $customer->setAttribute('completed_visits_count', $completedVisits);
        $customer->setAttribute('total_bookings_count', $customer->bookings()->count());
        $customer->setAttribute('total_spent', $totalSpent);
        $customer->setAttribute('loyalty_threshold', $threshold);
        $customer->setAttribute(
            'last_visit_at',
            $customer->bookings()
                ->where('status', BookingStatus::Completed->value)
                ->max('starts_at')
        );

        return response()->json([
            'data' => (new CustomerResource($customer))->resolve(),
            'bookings' => BookingResource::collection($bookings)->resolve(),
        ]);
    }

    public function update(Request $request, Customer $customer, CustomerLoyaltyService $loyalty): CustomerResource
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:160'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_vip' => ['required', 'boolean'],
        ]);

        $normalized = $loyalty->normalizePhone($validated['phone']);

        $customer->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'phone_normalized' => $normalized !== '' ? $normalized : $customer->phone_normalized,
            'email' => $validated['email'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_vip' => $validated['is_vip'],
        ]);

        ['threshold' => $threshold] = $loyalty->settingsThresholds();
        $customer->setAttribute('completed_visits_count', $loyalty->completedVisitsCount($customer));
        $customer->setAttribute('total_bookings_count', $customer->bookings()->count());
        $customer->setAttribute('loyalty_threshold', $threshold);

        return new CustomerResource($customer);
    }
}
