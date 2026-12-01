<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BlockedSlotResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date->toDateString(),
            'is_full_day' => $this->is_full_day,
            'starts_at_time' => $this->starts_at_time ? substr($this->starts_at_time, 0, 5) : null,
            'ends_at_time' => $this->ends_at_time ? substr($this->ends_at_time, 0, 5) : null,
            'reason' => $this->reason,
        ];
    }
}
