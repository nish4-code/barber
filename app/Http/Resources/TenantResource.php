<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TenantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'plan' => $this->plan,
            'billing_amount' => $this->billing_amount !== null ? (float) $this->billing_amount : null,
            'billing_currency' => $this->billing_currency ?: 'S/',
            'custom_domain' => $this->custom_domain,
            'landing_url' => $this->slug ? 'https://'.$this->slug.'.'.config('tenancy.base_domain') : null,
            'theme' => $this->whenLoaded('shopSetting', fn (): ?array => $this->shopSetting ? [
                'preset' => $this->shopSetting->theme_preset,
                'design' => $this->shopSetting->design,
                'primary_color' => $this->shopSetting->primary_color,
                'accent_color' => $this->shopSetting->accent_color,
            ] : null),
            'users_count' => $this->whenCounted('users'),
            'services_count' => $this->whenCounted('services'),
            'bookings_count' => $this->whenCounted('bookings'),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
