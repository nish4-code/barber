<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    public function run(): void
    {
        Testimonial::query()->updateOrCreate(
            ['author_label' => '— CLIENTE HABITUAL'],
            [
                'quote' => '“El único sitio donde no me preguntan qué quiero. Ya lo saben.”',
                'is_active' => true,
                'sort_order' => 1,
            ],
        );
    }
}
