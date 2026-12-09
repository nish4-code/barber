<?php

namespace App\Http\Resources;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\ShopSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $servicePrice = $this->whenLoaded('service', fn () => (float) $this->service->price);
        $originalPrice = $this->original_price !== null
            ? (float) $this->original_price
            : (is_numeric($servicePrice) ? (float) $servicePrice : null);
        $finalPrice = $this->final_price !== null
            ? (float) $this->final_price
            : $originalPrice;

        $visitsCount = null;
        $isFrequent = false;
        $isVip = false;

        if ($this->relationLoaded('customer') && $this->customer) {
            $threshold = max(1, (int) (ShopSetting::query()->value('loyalty_visits_threshold') ?? 5));
            $visitsCount = $this->customer->completed_visits_count !== null
                ? (int) $this->customer->completed_visits_count
                : Booking::query()
                    ->where('customer_id', $this->customer_id)
                    ->where('status', BookingStatus::Completed->value)
                    ->count();
            $isFrequent = $visitsCount >= $threshold;
            $isVip = (bool) $this->customer->is_vip;
        }

        return [
            'id' => $this->id,
            'reference_code' => strtoupper(substr((string) $this->id, -6)),
            'service_id' => $this->service_id,
            'service_name' => $this->whenLoaded('service', fn () => $this->service->name),
            'service_price' => $servicePrice,
            'customer_id' => $this->customer_id,
            'customer_name' => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'customer_email' => $this->customer_email,
            'customer_visits_count' => $visitsCount,
            'is_frequent_customer' => $isFrequent,
            'is_vip_customer' => $isVip,
            'original_price' => $originalPrice,
            'discount_percent' => (int) ($this->discount_percent ?? 0),
            'discount_amount' => (float) ($this->discount_amount ?? 0),
            'final_price' => $finalPrice,
            'discount_reason' => $this->discount_reason,
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'status' => $this->status->value,
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
