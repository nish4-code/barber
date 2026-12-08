<?php

namespace Database\Factories;

use App\Models\ShopSetting;
use Illuminate\Database\Eloquent\Factories\Factory;

class ShopSettingFactory extends Factory
{
    protected $model = ShopSetting::class;

    public function definition(): array
    {
        return [
            'brand_top' => 'STUDIO',
            'brand_bottom' => 'BARBER',
            'brand_full' => 'STUDIO BARBER',
            'design' => 'barber',
            'theme_preset' => 'classic',
            'primary_color' => null,
            'accent_color' => null,
            'category' => 'BARBERÍA CONTEMPORÁNEA · TU CIUDAD',
            'city' => 'TU CIUDAD',
            'since_label' => 'DESDE 2024',
            'hours_short' => 'MAR—SÁB · 10—20H',
            'hours_line_one' => 'MAR—SÁB',
            'hours_line_two' => '10:00—20:00',
            'address_short' => 'TU DIRECCIÓN',
            'address_line_one' => 'Calle Principal, 00',
            'address_line_two' => 'Tu ciudad',
            'phone' => '+34 000 00 00 00',
            'email' => 'hola@tubarberia.com',
            'instagram' => '@tubarberia',
            'intro' => 'Una barbería con el ojo puesto en el detalle. Aquí conocemos tu nombre, tu fade y cómo te gusta la barba. Entras como cliente. Sales como de los nuestros.',
            'ambience' => 'Un espacio para sentarte, desconectar y salir con un corte que se nota. Música baja, buenas conversaciones y el tiempo justo para hacer las cosas bien.',
            'space' => 'Madera, espejo y conversación. Un espacio pensado para que el ritual del corte empiece desde que cruzas la puerta.',
            'hero_image_path' => '/images/hero-barber.jpg',
            'ambience_image_path' => '/images/ambience-detail.jpg',
            'space_image_path' => '/images/space-interior.jpg',
            'meta_title' => 'Barber Studio — Cortes con carácter',
            'meta_description' => 'Plantilla de barbería premium con reservas online.',
            'copyright_year' => '2024',
            'slot_interval_minutes' => 30,
        ];
    }
}
