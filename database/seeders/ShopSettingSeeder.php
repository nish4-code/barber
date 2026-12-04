<?php

namespace Database\Seeders;

use App\Models\ShopSetting;
use Illuminate\Database\Seeder;

class ShopSettingSeeder extends Seeder
{
    public function run(): void
    {
        ShopSetting::query()->updateOrCreate(
            ['id' => 1],
            [
                'brand_top' => 'STUDIO',
                'brand_bottom' => 'BARBER',
                'brand_full' => 'STUDIO BARBER',
                'design' => 'barber',
                'category' => 'BARBERÍA CONTEMPORÁNEA · LIMA',
                'city' => 'LIMA',
                'since_label' => 'DESDE 2024',
                'hours_short' => 'MAR—SÁB · 10—20H',
                'hours_line_one' => 'MAR—SÁB',
                'hours_line_two' => '10:00—20:00',
                'address_short' => 'MIRAFLORES, LIMA',
                'address_line_one' => 'Av. Larco 450',
                'address_line_two' => 'Miraflores, Lima',
                'phone' => '+51 987 654 321',
                'email' => 'hola@studiobarber.pe',
                'instagram' => '@studiobarber.pe',
                'intro' => 'Una barbería con el ojo puesto en el detalle. Aquí conocemos tu nombre, tu fade y cómo te gusta la barba. Entras como cliente. Sales como de los nuestros.',
                'ambience' => 'Un espacio para sentarte, desconectar y salir con un corte que se nota. Música baja, buenas conversaciones y el tiempo justo para hacer las cosas bien.',
                'space' => 'Madera, espejo y conversación. Un espacio pensado para que el ritual del corte empiece desde que cruzas la puerta.',
                'hero_image_path' => '/images/hero-barber.jpg',
                'ambience_image_path' => '/images/ambience-detail.jpg',
                'space_image_path' => '/images/space-interior.jpg',
                'meta_title' => 'Studio Barber — Cortes con carácter',
                'meta_description' => 'Barbería contemporánea en Lima con reservas online.',
                'copyright_year' => '2026',
                'slot_interval_minutes' => 30,
            ],
        );
    }
}
