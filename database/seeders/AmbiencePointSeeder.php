<?php

namespace Database\Seeders;

use App\Models\AmbiencePoint;
use Illuminate\Database\Seeder;

class AmbiencePointSeeder extends Seeder
{
    public function run(): void
    {
        $points = [
            ['title' => 'Diagnóstico capilar', 'subtitle' => 'Evaluamos tu cabello antes de cada servicio'],
            ['title' => 'Fórmulas botánicas', 'subtitle' => 'Productos suaves sin sulfatos agresivos'],
            ['title' => 'Tu ritmo', 'subtitle' => 'Citas sin prisas y atención dedicada'],
        ];

        foreach ($points as $index => $point) {
            AmbiencePoint::query()->updateOrCreate(
                ['title' => $point['title']],
                $point + ['sort_order' => $index + 1],
            );
        }
    }
}
