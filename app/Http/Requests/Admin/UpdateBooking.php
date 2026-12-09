<?php

namespace App\Http\Requests\Admin;

use App\Enums\BookingStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBooking extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(BookingStatus::class)],
            'notes' => ['nullable', 'string', 'max:500'],
            'date' => ['nullable', 'required_with:time', 'date_format:Y-m-d'],
            'time' => ['nullable', 'required_with:date', 'date_format:H:i'],
            'notify_email' => ['nullable', 'boolean'],
            'discount_percent' => ['nullable', 'integer', 'min:0', 'max:100'],
            'discount_amount' => ['nullable', 'numeric', 'min:0', 'max:10000'],
            'discount_reason' => ['nullable', 'string', 'max:120'],
        ];
    }
}
