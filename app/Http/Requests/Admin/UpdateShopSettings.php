<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateShopSettings extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'brand_top' => ['required', 'string', 'max:60'],
            'brand_bottom' => ['required', 'string', 'max:60'],
            'brand_full' => ['required', 'string', 'max:120'],
            'design' => ['required', 'string', Rule::in(['barber', 'salon'])],
            'category' => ['required', 'string', 'max:160'],
            'city' => ['required', 'string', 'max:80'],
            'since_label' => ['required', 'string', 'max:60'],
            'hours_short' => ['required', 'string', 'max:80'],
            'hours_line_one' => ['required', 'string', 'max:60'],
            'hours_line_two' => ['required', 'string', 'max:60'],
            'address_short' => ['required', 'string', 'max:80'],
            'address_line_one' => ['required', 'string', 'max:120'],
            'address_line_two' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['required', 'email', 'max:160'],
            'instagram' => ['required', 'string', 'max:80'],
            'intro' => ['required', 'string', 'max:600'],
            'ambience' => ['required', 'string', 'max:600'],
            'space' => ['required', 'string', 'max:600'],
            'hero_image_path' => ['required', 'string', 'max:255'],
            'ambience_image_path' => ['required', 'string', 'max:255'],
            'space_image_path' => ['required', 'string', 'max:255'],
            'meta_title' => ['required', 'string', 'max:160'],
            'meta_description' => ['required', 'string', 'max:255'],
            'copyright_year' => ['required', 'digits:4'],
            'slot_interval_minutes' => ['required', 'integer', 'min:5', 'max:240'],
            'loyalty_visits_threshold' => ['nullable', 'integer', 'min:1', 'max:100'],
            'loyalty_discount_percent' => ['nullable', 'integer', 'min:0', 'max:100'],
        ];
    }
}
