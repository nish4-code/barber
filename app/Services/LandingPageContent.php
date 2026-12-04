<?php

namespace App\Services;

use App\Models\AmbiencePoint;
use App\Models\BlockedSlot;
use App\Models\BusinessHour;
use App\Models\NavLink;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\ShopSetting;
use App\Models\Testimonial;

class LandingPageContent
{
    private const DEFAULT_IMAGES = [
        'barber' => [
            'hero' => '/images/hero-barber.jpg',
            'ambience' => '/images/ambience-detail.jpg',
            'space' => '/images/space-interior.jpg',
        ],
        'salon' => [
            'hero' => '/images/salon-hero.jpg',
            'ambience' => '/images/salon-ambience.jpg',
            'space' => '/images/salon-space.jpg',
        ],
    ];

    public function build(): array
    {
        $settings = ShopSetting::current();
        $testimonial = Testimonial::query()->active()->ordered()->first();
        $design = $settings->design ?: 'barber';

        return [
            'brandTop' => $settings->brand_top,
            'brandBottom' => $settings->brand_bottom,
            'brandFull' => $settings->brand_full,
            'design' => $design,
            'category' => $settings->category,
            'city' => $settings->city,
            'since' => $settings->since_label,
            'hours' => $settings->hours_short,
            'hoursLines' => [$settings->hours_line_one, $settings->hours_line_two],
            'addressShort' => $settings->address_short,
            'addressLines' => [$settings->address_line_one, $settings->address_line_two],
            'phone' => $settings->phone,
            'email' => $settings->email,
            'instagram' => $settings->instagram,
            'intro' => $settings->intro,
            'ambience' => $settings->ambience,
            'space' => $settings->space,
            'quote' => $testimonial?->quote,
            'quoteBy' => $testimonial?->author_label,
            'year' => $settings->copyright_year,
            'openDays' => BusinessHour::query()
                ->where('is_closed', false)
                ->orderBy('day_of_week')
                ->pluck('day_of_week')
                ->map(fn ($day) => (int) $day)
                ->values()
                ->all(),
            'blockedDates' => BlockedSlot::query()
                ->where('is_full_day', true)
                ->whereDate('date', '>=', today())
                ->whereDate('date', '<=', today()->addDays(35))
                ->get()
                ->map(fn (BlockedSlot $slot) => $slot->date->toDateString())
                ->unique()
                ->values()
                ->all(),
            'metaTitle' => $settings->meta_title,
            'metaDescription' => $settings->meta_description,
            'images' => [
                'hero' => $this->resolveImage($settings->hero_image_path, 'hero', $design),
                'ambience' => $this->resolveImage($settings->ambience_image_path, 'ambience', $design),
                'space' => $this->resolveImage($settings->space_image_path, 'space', $design),
            ],
            'navLinks' => NavLink::query()->active()->ordered()->get()
                ->map(fn (NavLink $link) => ['href' => $link->href, 'label' => $link->label])
                ->values()
                ->all(),
            'ambiencePoints' => AmbiencePoint::query()->ordered()->get()
                ->map(fn (AmbiencePoint $point) => ['title' => $point->title, 'subtitle' => $point->subtitle])
                ->values()
                ->all(),
            'portfolio' => PortfolioItem::query()->active()->ordered()->get()
                ->map(fn (PortfolioItem $item) => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'category' => $item->category,
                    'image' => $item->image_path,
                ])
                ->values()
                ->all(),
            'services' => Service::query()->active()->ordered()->get()
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'name' => $service->name,
                    'detail' => $service->detail,
                    'duration' => $service->duration_minutes.' MIN',
                    'durationMinutes' => $service->duration_minutes,
                    'price' => $this->formatPrice($service),
                    'icon' => $service->icon,
                    'featured' => $service->is_featured,
                ])
                ->values()
                ->all(),
        ];
    }

    private function formatPrice(Service $service): string
    {
        $amount = rtrim(rtrim(number_format((float) $service->price, 2, '.', ''), '0'), '.');

        if ($service->currency_symbol === '€') {
            return $amount.$service->currency_symbol;
        }

        return $service->currency_symbol.' '.$amount;
    }

    private function resolveImage(?string $storedPath, string $slot, string $design): string
    {
        $targetDefaults = self::DEFAULT_IMAGES[$design] ?? self::DEFAULT_IMAGES['barber'];
        $knownDefaults = array_column(self::DEFAULT_IMAGES, $slot);

        if ($storedPath === null || $storedPath === '' || in_array($storedPath, $knownDefaults, true)) {
            return $targetDefaults[$slot];
        }

        return $storedPath;
    }
}
