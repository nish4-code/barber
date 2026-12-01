<?php

namespace App\Enums;

enum BookingStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';
    case Completed = 'completed';

    public function blocksSlot(): bool
    {
        return match ($this) {
            self::Pending, self::Confirmed => true,
            self::Cancelled, self::Completed => false,
        };
    }
}
