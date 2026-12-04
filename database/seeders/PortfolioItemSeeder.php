<?php

namespace Database\Seeders;

use App\Models\PortfolioItem;
use Illuminate\Database\Seeder;

class PortfolioItemSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['title' => 'Balayage miel', 'category' => 'Color', 'image_path' => '/images/salon-work-1.jpg'],
            ['title' => 'Recogido suave', 'category' => 'Peinado', 'image_path' => '/images/salon-work-2.jpg'],
            ['title' => 'Manicure nude spa', 'category' => 'Manicure', 'image_path' => '/images/salon-work-3.jpg'],
            ['title' => 'Tratamiento facial botánico', 'category' => 'Cuidado facial', 'image_path' => '/images/salon-work-4.jpg'],
        ];

        foreach ($items as $index => $item) {
            PortfolioItem::query()->updateOrCreate(
                ['title' => $item['title']],
                $item + ['is_active' => true, 'sort_order' => $index + 1],
            );
        }
    }
}
