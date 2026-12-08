<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use App\Models\Concerns\HasUlid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'tenant_id', 'brand_top', 'brand_bottom', 'brand_full', 'design', 'theme_preset', 'primary_color', 'accent_color', 'category', 'city', 'since_label',
    'hours_short', 'hours_line_one', 'hours_line_two', 'address_short',
    'address_line_one', 'address_line_two', 'phone', 'email', 'instagram',
    'intro', 'ambience', 'space', 'hero_image_path', 'ambience_image_path',
    'space_image_path', 'meta_title', 'meta_description', 'copyright_year',
    'slot_interval_minutes', 'loyalty_visits_threshold', 'loyalty_discount_percent',
])]
class ShopSetting extends Model
{
    use BelongsToTenant, HasFactory, HasUlid;

    protected function casts(): array
    {
        return [
            'slot_interval_minutes' => 'integer',
            'loyalty_visits_threshold' => 'integer',
            'loyalty_discount_percent' => 'integer',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrFail();
    }
}
