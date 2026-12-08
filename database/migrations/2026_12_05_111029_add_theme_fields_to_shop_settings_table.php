<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shop_settings', function (Blueprint $table) {
            $table->string('theme_preset', 40)->default('classic')->after('design');
            $table->string('primary_color', 7)->nullable()->after('theme_preset');
            $table->string('accent_color', 7)->nullable()->after('primary_color');
        });
    }

    public function down(): void
    {
        Schema::table('shop_settings', function (Blueprint $table) {
            $table->dropColumn(['theme_preset', 'primary_color', 'accent_color']);
        });
    }
};
