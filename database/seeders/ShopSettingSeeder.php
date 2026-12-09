<?php

namespace Database\Seeders;

use App\Models\ShopSetting;
use Illuminate\Database\Seeder;

class ShopSettingSeeder extends Seeder
{
    public function run(): void
    {
        ShopSetting::query()->updateOrCreate(
            [],
            [
                'brand_top' => 'ATELIER',
                'brand_bottom' => 'LUMIÈRE',
                'brand_full' => 'ATELIER LUMIÈRE',
                'design' => 'salon',
                'theme_preset' => 'blush',
                'primary_color' => null,
                'accent_color' => null,
                'category' => 'SALÓN DE BELLEZA · LIMA',
                'city' => 'LIMA',
                'since_label' => 'DESDE 2024',
                'hours_short' => 'MAR—SÁB · 10—20H',
                'hours_line_one' => 'MAR—SÁB',
                'hours_line_two' => '10:00—20:00',
                'address_short' => 'SAN ISIDRO, LIMA',
                'address_line_one' => 'Av. Conquistadores 620',
                'address_line_two' => 'San Isidro, Lima',
                'phone' => '+51 987 654 321',
                'email' => 'hola@atelierlumiere.pe',
                'instagram' => '@atelierlumiere.pe',
                'intro' => 'Un salón íntimo pensado para cuidar tu cabello y tu piel con calma. Diagnóstico real, fórmulas botánicas y acabados luminosos que acompañan tu ritmo.',
                'ambience' => 'Luz natural, aromas suaves y manos expertas. Un espacio para desconectar del ruido y dedicarte un momento sin prisas.',
                'space' => 'Piedra travertino, espejos en arco y luz cálida. Cada detalle del espacio acompaña tu experiencia desde que cruzas la puerta.',
                'hero_image_path' => '/images/salon-hero.jpg',
                'ambience_image_path' => '/images/salon-ambience.jpg',
                'space_image_path' => '/images/salon-space.jpg',
                'meta_title' => 'Atelier Lumière — Salón de belleza y cuidado capilar',
                'meta_description' => 'Salón de belleza contemporáneo en Lima con reservas online. Cabello, color, tratamientos y cuidado personal.',
                'copyright_year' => '2026',
                'slot_interval_minutes' => 30,
            ],
        );
    }
}
