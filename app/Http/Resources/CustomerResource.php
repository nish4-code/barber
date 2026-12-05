<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $completedVisits = (int) ($this->completed_visits_count ?? 0);
        $threshold = max(1, (int) ($this->loyalty_threshold ?? 5));

        return [
            'id' => $this->id,
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'notes' => $this->notes,
            'is_vip' => (bool) $this->is_vip,
            'completed_visits' => $completedVisits,
            'total_bookings' => (int) ($this->total_bookings_count ?? 0),
            'is_frequent' => $completedVisits >= $threshold,
            'total_spent' => round((float) ($this->total_spent ?? 0), 2),
            'last_visit_at' => $this->last_visit_at,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
