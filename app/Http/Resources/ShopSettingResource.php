<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShopSettingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return $this->resource->only([
            'brand_top', 'brand_bottom', 'brand_full', 'design', 'category', 'city', 'since_label',
            'hours_short', 'hours_line_one', 'hours_line_two', 'address_short',
            'address_line_one', 'address_line_two', 'phone', 'email', 'instagram',
            'intro', 'ambience', 'space', 'hero_image_path', 'ambience_image_path',
            'space_image_path', 'meta_title', 'meta_description', 'copyright_year',
            'slot_interval_minutes', 'loyalty_visits_threshold', 'loyalty_discount_percent',
        ]);
    }
}
