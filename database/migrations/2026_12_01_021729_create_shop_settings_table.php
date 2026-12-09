<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shop_settings', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('tenant_id')->constrained()->cascadeOnDelete();
            $table->unique('tenant_id');
            $table->string('brand_top');
            $table->string('brand_bottom');
            $table->string('brand_full');
            $table->string('category');
            $table->string('city');
            $table->string('since_label');
            $table->string('hours_short');
            $table->string('hours_line_one');
            $table->string('hours_line_two');
            $table->string('address_short');
            $table->string('address_line_one');
            $table->string('address_line_two');
            $table->string('phone');
            $table->string('email');
            $table->string('instagram');
            $table->text('intro');
            $table->text('ambience');
            $table->text('space');
            $table->string('hero_image_path');
            $table->string('ambience_image_path');
            $table->string('space_image_path');
            $table->string('meta_title');
            $table->string('meta_description');
            $table->string('copyright_year', 4);
            $table->unsignedSmallInteger('slot_interval_minutes')->default(30);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shop_settings');
    }
};
