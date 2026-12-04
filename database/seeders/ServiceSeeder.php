<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            ['name' => 'Corte y brushing', 'detail' => 'Diagnóstico, lavado relajante, corte y secado con forma', 'duration_minutes' => 60, 'price' => 65, 'icon' => 'scissors', 'is_featured' => false],
            ['name' => 'Balayage e iluminación', 'detail' => 'Diseño de luz natural con matiz y protección capilar', 'duration_minutes' => 150, 'price' => 240, 'icon' => 'sparkle', 'is_featured' => true],
            ['name' => 'Ritual de hidratación botánica', 'detail' => 'Mascarilla nutritiva, masaje craneal y sellado de brillo', 'duration_minutes' => 45, 'price' => 85, 'icon' => 'droplets', 'is_featured' => false],
            ['name' => 'Manicure spa semipermanente', 'detail' => 'Limado, cutícula, exfoliación y esmaltado duradero', 'duration_minutes' => 50, 'price' => 55, 'icon' => 'flower', 'is_featured' => false],
            ['name' => 'Peinado de evento', 'detail' => 'Ondas suaves, recogido o styling de larga duración', 'duration_minutes' => 60, 'price' => 90, 'icon' => 'brush', 'is_featured' => false],
        ];

        foreach ($services as $index => $service) {
            Service::query()->updateOrCreate(
                ['name' => $service['name']],
                $service + ['currency_symbol' => 'S/', 'is_active' => true, 'sort_order' => $index + 1],
            );
        }
    }
}
