<?php

namespace Database\Seeders;

use App\Models\PortfolioItem;
use Illuminate\Database\Seeder;

class PortfolioItemSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'title' => 'Skin fade limpio',
                'category' => 'Degradado',
                'image_path' => '/images/barber-work-1.jpg',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'title' => 'Perfilado de barba',
                'category' => 'Barba y toalla caliente',
                'image_path' => '/images/barber-work-2.jpg',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'title' => 'Corte clásico a tijera',
                'category' => 'Tijera',
                'image_path' => '/images/barber-work-3.jpg',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'title' => 'Degradado con textura',
                'category' => 'Estilo urbano',
                'image_path' => '/images/barber-work-4.jpg',
                'sort_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($items as $item) {
            PortfolioItem::query()->updateOrCreate(
                ['title' => $item['title']],
                $item,
            );
        }
    }
}
