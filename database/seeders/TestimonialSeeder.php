<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    public function run(): void
    {
        Testimonial::query()->updateOrCreate(
            ['author_label' => '— CLIENTA HABITUAL'],
            [
                'quote' => '“Salí con el cabello más luminoso que nunca. Se nota el cuidado y la calma en cada detalle.”',
                'is_active' => true,
                'sort_order' => 1,
            ],
        );
    }
}
