<?php

namespace App\Support;

class LandingTheme
{
    public static function defaults(): array
    {
        return config('landing_presets.design_defaults', []);
    }

    public static function defaultPalette(string $design): string
    {
        return self::defaults()[$design] ?? 'classic';
    }

    public static function isCompatible(string $design, string $palette): bool
    {
        return in_array($design, config('landing_presets.compatible', [])[$palette] ?? [], true);
    }

    public static function designs(): array
    {
        return config('landing_designs.designs', []);
    }

    public static function designKeys(): array
    {
        return array_keys(self::designs());
    }

    public static function images(string $design): array
    {
        return self::designs()[$design]['images'] ?? self::designs()['barber']['images'];
    }

    public static function allDefaultImages(): array
    {
        $slots = ['hero', 'ambience', 'space'];
        $images = [];

        foreach ($slots as $slot) {
            $images[$slot] = collect(self::designs())
                ->pluck("images.{$slot}")
                ->filter()
                ->unique()
                ->values()
                ->all();
        }

        return $images;
    }
}
