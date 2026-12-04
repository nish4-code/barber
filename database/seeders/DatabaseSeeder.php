<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@salon.test'],
            [
                'name' => 'Directora del Salón',
                'role_title' => 'Directora / Estilista principal',
                'password' => 'password',
                'is_admin' => true,
            ],
        );

        $this->call([
            ShopSettingSeeder::class,
            ServiceSeeder::class,
            AmbiencePointSeeder::class,
            NavLinkSeeder::class,
            TestimonialSeeder::class,
            PortfolioItemSeeder::class,
            BusinessHourSeeder::class,
        ]);
    }
}
