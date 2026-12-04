<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'brand_top', 'brand_bottom', 'brand_full', 'design', 'category', 'city', 'since_label',
    'hours_short', 'hours_line_one', 'hours_line_two', 'address_short',
    'address_line_one', 'address_line_two', 'phone', 'email', 'instagram',
    'intro', 'ambience', 'space', 'hero_image_path', 'ambience_image_path',
    'space_image_path', 'meta_title', 'meta_description', 'copyright_year',
    'slot_interval_minutes',
])]
class ShopSetting extends Model
{
    use HasFactory;

    public static function current(): self
    {
        return self::query()->firstOrFail();
    }
}
