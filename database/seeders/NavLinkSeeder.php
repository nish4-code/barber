<?php

namespace Database\Seeders;

use App\Models\NavLink;
use Illuminate\Database\Seeder;

class NavLinkSeeder extends Seeder
{
    public function run(): void
    {
        $links = [
            ['label' => 'Servicios', 'href' => '#servicios'],
            ['label' => 'El ambiente', 'href' => '#ambiente'],
            ['label' => 'La casa', 'href' => '#casa'],
            ['label' => 'Reservar', 'href' => '#reservar'],
        ];

        foreach ($links as $index => $link) {
            NavLink::query()->updateOrCreate(
                ['href' => $link['href']],
                $link + ['is_active' => true, 'sort_order' => $index + 1],
            );
        }
    }
}
