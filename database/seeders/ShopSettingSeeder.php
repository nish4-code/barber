<?php

namespace Database\Seeders;

use App\Models\ShopSetting;
use Illuminate\Database\Seeder;

class ShopSettingSeeder extends Seeder
{
    public function run(): void
    {
        if (ShopSetting::query()->exists()) {
            return;
        }

        ShopSetting::factory()->create();
    }
}
