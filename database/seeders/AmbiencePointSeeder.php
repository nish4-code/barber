<?php

namespace Database\Seeders;

use App\Models\AmbiencePoint;
use Illuminate\Database\Seeder;

class AmbiencePointSeeder extends Seeder
{
    public function run(): void
    {
        $points = [
            ['title' => 'Consulta personal', 'subtitle' => 'Antes de cada servicio'],
            ['title' => 'Acabado cuidado', 'subtitle' => 'Detalle hasta el último pelo'],
            ['title' => 'Tu estilo', 'subtitle' => 'Siempre a tu manera'],
        ];

        foreach ($points as $index => $point) {
            AmbiencePoint::query()->updateOrCreate(
                ['title' => $point['title']],
                $point + ['sort_order' => $index + 1],
            );
        }
    }
}
