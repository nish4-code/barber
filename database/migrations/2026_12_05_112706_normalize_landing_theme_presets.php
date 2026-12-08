<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('shop_settings')
            ->whereIn('design', ['salon', 'minimal'])
            ->where('theme_preset', 'classic')
            ->whereNull('primary_color')
            ->whereNull('accent_color')
            ->update(['theme_preset' => 'blush']);
    }

    public function down(): void
    {
        DB::table('shop_settings')
            ->whereIn('design', ['salon', 'minimal'])
            ->where('theme_preset', 'blush')
            ->whereNull('primary_color')
            ->whereNull('accent_color')
            ->update(['theme_preset' => 'classic']);
    }
};
