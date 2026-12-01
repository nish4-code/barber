<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            ['name' => 'Corte clásico', 'detail' => 'Tijera, máquina y acabado a navaja', 'duration_minutes' => 45, 'price' => 28, 'icon' => 'scissors', 'is_featured' => false],
            ['name' => 'Skin fade', 'detail' => 'Degradado preciso, como debe ser', 'duration_minutes' => 50, 'price' => 32, 'icon' => 'contrast', 'is_featured' => false],
            ['name' => 'Barba clásica', 'detail' => 'Perfilado, toalla caliente y ritual', 'duration_minutes' => 30, 'price' => 22, 'icon' => 'circle-dashed', 'is_featured' => false],
            ['name' => 'Corte + barba', 'detail' => 'El ritual completo de la casa', 'duration_minutes' => 75, 'price' => 48, 'icon' => 'sparkle', 'is_featured' => true],
        ];

        foreach ($services as $index => $service) {
            Service::query()->updateOrCreate(
                ['name' => $service['name']],
                $service + ['currency_symbol' => 'S/', 'is_active' => true, 'sort_order' => $index + 1],
            );
        }
    }
}
