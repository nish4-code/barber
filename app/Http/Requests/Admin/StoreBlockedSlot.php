<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreBlockedSlot extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d'],
            'is_full_day' => ['required', 'boolean'],
            'starts_at_time' => ['nullable', 'required_if:is_full_day,false', 'date_format:H:i'],
            'ends_at_time' => ['nullable', 'required_if:is_full_day,false', 'date_format:H:i', 'after:starts_at_time'],
            'reason' => ['required', 'string', 'max:160'],
        ];
    }
}
