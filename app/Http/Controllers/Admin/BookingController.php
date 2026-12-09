<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdminBooking;
use App\Http\Requests\Admin\UpdateBooking;
use App\Http\Resources\BookingResource;
use App\Mail\BookingRescheduledMail;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Services\CustomerLoyaltyService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function index(Request $request, CustomerLoyaltyService $loyalty): AnonymousResourceCollection
    {
        $loyalty->syncUnlinkedBookings();

        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'status' => ['nullable', Rule::enum(BookingStatus::class)],
            'service_id' => ['nullable', 'string', 'exists:services,id'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'scope' => ['nullable', 'in:upcoming,today,past'],
            'per_page' => ['nullable', 'integer', 'in:10,15,25,50'],
        ]);

        $perPage = (int) ($filters['per_page'] ?? 15);
        $now = now()->format('Y-m-d H:i:s');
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
            ->when($filters['service_id'] ?? null, fn ($query, $serviceId) => $query->where('service_id', $serviceId))
            ->when($filters['date'] ?? null, fn ($query, $date) => $query->whereDate('starts_at', $date))
            ->when($filters['scope'] ?? null, function ($query, $scope) use ($now) {
                match ($scope) {
                    'upcoming' => $query->where('starts_at', '>=', $now),
                    'today' => $query->whereDate('starts_at', today()),
                    'past' => $query->where('starts_at', '<', $now),
                    default => null,
                };
            })
            ->orderByRaw('CASE WHEN starts_at >= ? THEN 0 ELSE 1 END ASC', [$now])
            ->orderByRaw('CASE WHEN starts_at >= ? THEN starts_at END ASC', [$now])
            ->orderByDesc('starts_at')
            ->paginate($perPage);

        return BookingResource::collection($bookings);
    }

    public function store(StoreAdminBooking $request, CustomerLoyaltyService $loyalty): BookingResource
    {
        $validated = $request->validated();
        $service = Service::query()->findOrFail($validated['service_id']);
        $startsAt = CarbonImmutable::parse($validated['date'].' '.$validated['time']);

        if ($startsAt->lessThan(CarbonImmutable::now())) {
            throw ValidationException::withMessages([
                'time' => 'No puedes crear una cita en una fecha u hora que ya pasó.',
            ]);
        }

        $endsAt = $startsAt->addMinutes($service->duration_minutes);

        $hasConflict = Booking::query()
            ->blockingSlots()
            ->overlapping($startsAt, $endsAt)
            ->exists();

        if ($hasConflict) {
            throw ValidationException::withMessages([
                'time' => 'Ese horario ya está ocupado por otra reserva.',
            ]);
        }

        $customer = $loyalty->findOrCreateFromBooking(
            $validated['customer_name'],
            $validated['customer_phone'],
            $validated['customer_email'] ?? null,
        );

        $hasExplicitAmount = array_key_exists('discount_amount', $validated) && $validated['discount_amount'] !== null;
        $hasExplicitPercent = array_key_exists('discount_percent', $validated) && $validated['discount_percent'] !== null;

        if ($hasExplicitAmount && (float) $validated['discount_amount'] > 0) {
            $pricing = $loyalty->calculatePricingByAmount(
                (float) $service->price,
                (float) $validated['discount_amount'],
                $validated['discount_reason'] ?? null,
            );
        } elseif ($hasExplicitPercent) {
            $pricing = $loyalty->calculatePricing(
                (float) $service->price,
                (int) $validated['discount_percent'],
                $validated['discount_reason'] ?? null,
            );
        } elseif ($hasExplicitAmount) {
            $pricing = $loyalty->calculatePricingByAmount((float) $service->price, 0, null);
        } else {
            $evaluation = $loyalty->evaluateByPhone($validated['customer_phone']);
            $pricing = $loyalty->calculatePricing(
                (float) $service->price,
                $evaluation['qualifies_for_discount'] ? $evaluation['discount_percent'] : 0,
                $evaluation['reason'],
            );
        }

        $booking = Booking::query()->create([
            'service_id' => $service->id,
            'customer_id' => $customer->id,
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'customer_email' => $validated['customer_email'] ?? null,
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'status' => $validated['status'] ?? BookingStatus::Confirmed->value,
            'notes' => $validated['notes'] ?? null,
            ...$pricing,
        ]);

        return new BookingResource($booking->load(['service', 'customer']));
    }

    public function update(UpdateBooking $request, Booking $booking, CustomerLoyaltyService $loyalty): BookingResource
    {
        $validated = $request->validated();
        $booking->load('service');

        $previousStartsAt = $booking->starts_at->copy();
        $wasRescheduled = false;
        $attributes = [
            'status' => $validated['status'],
            'notes' => $validated['notes'] ?? null,
        ];

        $hasAmount = array_key_exists('discount_amount', $validated) && $validated['discount_amount'] !== null;
        $hasPercent = array_key_exists('discount_percent', $validated) && $validated['discount_percent'] !== null;

        if ($hasAmount && (float) $validated['discount_amount'] > 0) {
            $basePrice = (float) ($booking->original_price ?? $booking->service->price);
            $attributes = [
                ...$attributes,
                ...$loyalty->calculatePricingByAmount(
                    $basePrice,
                    (float) $validated['discount_amount'],
                    $validated['discount_reason'] ?? null,
                ),
            ];
        } elseif ($hasPercent) {
            $basePrice = (float) ($booking->original_price ?? $booking->service->price);
            $attributes = [
                ...$attributes,
                ...$loyalty->calculatePricing(
                    $basePrice,
                    (int) $validated['discount_percent'],
                    $validated['discount_reason'] ?? null,
                ),
            ];
        } elseif ($hasAmount) {
            $basePrice = (float) ($booking->original_price ?? $booking->service->price);
            $attributes = [
                ...$attributes,
                ...$loyalty->calculatePricingByAmount($basePrice, 0, null),
            ];
        }

        if (! empty($validated['date']) && ! empty($validated['time'])) {
            $newStartsAt = CarbonImmutable::parse($validated['date'].' '.$validated['time']);
            $wasRescheduled = ! $newStartsAt->equalTo($booking->starts_at);

            if ($wasRescheduled && $newStartsAt->lessThan(CarbonImmutable::now())) {
                throw ValidationException::withMessages([
                    'time' => 'No puedes reprogramar una cita a una fecha u hora que ya pasó.',
                ]);
            }

            $newEndsAt = $newStartsAt->addMinutes($booking->service->duration_minutes);

            $hasConflict = Booking::query()
                ->whereKeyNot($booking->id)
                ->blockingSlots()
                ->overlapping($newStartsAt, $newEndsAt)
                ->exists();

            if ($hasConflict) {
                throw ValidationException::withMessages([
                    'time' => 'Ese horario ya está ocupado por otra reserva.',
                ]);
            }

            $attributes['starts_at'] = $newStartsAt;
            $attributes['ends_at'] = $newEndsAt;
        }

        $booking->update($attributes);

        $emailSent = false;

        if ($wasRescheduled && $request->boolean('notify_email') && filled($booking->customer_email)) {
            Mail::to($booking->customer_email)->send(
                new BookingRescheduledMail($booking->fresh('service'), $previousStartsAt, ShopSetting::query()->first()),
            );
            $emailSent = true;
        }

        return (new BookingResource($booking->fresh('service')))->additional([
            'meta' => ['email_sent' => $emailSent],
        ]);
    }

    public function destroy(Booking $booking): Response
    {
        $booking->delete();

        return response()->noContent();
    }
}
