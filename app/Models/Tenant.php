<?php

namespace App\Models;

use App\Enums\TenantStatus;
use App\Models\Concerns\HasUlid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['name', 'slug', 'status', 'plan', 'billing_amount', 'billing_currency', 'custom_domain'])]
class Tenant extends Model
{
    use HasFactory, HasUlid;

    protected function casts(): array
    {
        return [
            'status' => TenantStatus::class,
            'billing_amount' => 'decimal:2',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function shopSetting(): HasOne
    {
        return $this->hasOne(ShopSetting::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }

    public function isActive(): bool
    {
        return $this->status === TenantStatus::Active;
    }
}
