<?php

namespace App\Enums;

enum AnnouncementLevel: string
{
    case Info = 'info';
    case Warning = 'warning';
    case Success = 'success';

    public function label(): string
    {
        return match ($this) {
            self::Info => 'Informativo',
            self::Warning => 'Importante',
            self::Success => 'Novedad',
        };
    }
}
