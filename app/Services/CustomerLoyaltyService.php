<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\ShopSetting;

class CustomerLoyaltyService
{
    public function normalizePhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone) ?? '';
    }

    public function findByPhone(string $phone): ?Customer
    {
        $normalized = $this->normalizePhone($phone);

        if ($normalized === '') {
            return null;
        }

        return Customer::query()->where('phone_normalized', $normalized)->first();
    }

    public function findOrCreateFromBooking(string $name, string $phone, ?string $email = null): Customer
    {
        $normalized = $this->normalizePhone($phone);
        $lookupKey = $normalized !== '' ? $normalized : trim($phone);

        $customer = Customer::query()->where('phone_normalized', $lookupKey)->first();

        if ($customer) {
            $updates = [];

            if (filled($name) && $customer->name !== $name) {
                $updates['name'] = $name;
            }

            if (filled($email) && blank($customer->email)) {
                $updates['email'] = $email;
            }

            if ($updates !== []) {
                $customer->update($updates);
            }

            return $customer;
        }

        return Customer::query()->create([
            'name' => $name,
            'phone' => $phone,
            'phone_normalized' => $lookupKey,
            'email' => $email,
        ]);
    }

    public function syncUnlinkedBookings(): void
    {
        $unlinked = Booking::query()
            ->whereNull('customer_id')
            ->orderBy('id')
            ->get();

        if ($unlinked->isEmpty()) {
            return;
        }

        foreach ($unlinked as $booking) {
            $customer = $this->findOrCreateFromBooking(
                (string) $booking->customer_name,
                (string) $booking->customer_phone,
                $booking->customer_email,
            );

            $booking->update(['customer_id' => $customer->id]);
        }
    }

    public function completedVisitsCount(Customer $customer): int
    {
        return Booking::query()
            ->where('customer_id', $customer->id)
            ->where('status', BookingStatus::Completed->value)
            ->count();
    }

    public function settingsThresholds(): array
    {
        $settings = ShopSetting::query()->first();

        return [
            'threshold' => max(1, (int) ($settings?->loyalty_visits_threshold ?? 5)),
            'discount_percent' => max(0, min(100, (int) ($settings?->loyalty_discount_percent ?? 10))),
        ];
    }

    public function evaluateByPhone(string $phone): array
    {
        ['threshold' => $threshold, 'discount_percent' => $discountPercent] = $this->settingsThresholds();
        $customer = $this->findByPhone($phone);

        if (! $customer) {
            return [
                'found' => false,
                'completed_visits' => 0,
                'is_frequent' => false,
                'is_vip' => false,
                'qualifies_for_discount' => false,
                'discount_percent' => 0,
                'threshold' => $threshold,
                'visits_remaining' => $threshold,
                'reason' => null,
            ];
        }

        $completedVisits = $this->completedVisitsCount($customer);
        $isFrequent = $completedVisits >= $threshold;
        $qualifies = ($isFrequent || $customer->is_vip) && $discountPercent > 0;
        $reason = $qualifies
            ? ($customer->is_vip && ! $isFrequent ? 'Cliente VIP' : 'Cliente frecuente')
            : null;

        return [
            'found' => true,
            'completed_visits' => $completedVisits,
            'is_frequent' => $isFrequent,
            'is_vip' => $customer->is_vip,
            'qualifies_for_discount' => $qualifies,
            'discount_percent' => $qualifies ? $discountPercent : 0,
            'threshold' => $threshold,
            'visits_remaining' => max(0, $threshold - $completedVisits),
            'reason' => $reason,
        ];
    }

    public function calculatePricing(float $originalPrice, int $discountPercent = 0, ?string $reason = null): array
    {
        $clampedPercent = max(0, min(100, $discountPercent));
        $discountAmount = round($originalPrice * ($clampedPercent / 100), 2);
        $finalPrice = max(0, round($originalPrice - $discountAmount, 2));

        return [
            'original_price' => round($originalPrice, 2),
            'discount_percent' => $clampedPercent,
            'discount_amount' => $discountAmount,
            'final_price' => $finalPrice,
            'discount_reason' => $clampedPercent > 0 ? ($reason ?: 'Descuento aplicado') : null,
        ];
    }

    public function calculatePricingByAmount(float $originalPrice, float $discountAmount = 0, ?string $reason = null): array
    {
        $clampedAmount = max(0, min($originalPrice, round($discountAmount, 2)));
        $finalPrice = max(0, round($originalPrice - $clampedAmount, 2));

        return [
            'original_price' => round($originalPrice, 2),
            'discount_percent' => 0,
            'discount_amount' => $clampedAmount,
            'final_price' => $finalPrice,
            'discount_reason' => $clampedAmount > 0 ? ($reason ?: 'Descuento aplicado') : null,
        ];
    }
}
