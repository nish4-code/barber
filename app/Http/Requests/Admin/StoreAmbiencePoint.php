<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreAmbiencePoint extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'subtitle' => ['required', 'string', 'max:160'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:65000'],
        ];
    }
}
