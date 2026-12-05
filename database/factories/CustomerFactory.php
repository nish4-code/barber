<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class CustomerFactory extends Factory
{
    protected $model = Customer::class;

    public function definition(): array
    {
        $digits = '9'.$this->faker->unique()->numerify('########');

        return [
            'name' => $this->faker->name(),
            'phone' => '+51 '.$digits,
            'phone_normalized' => '51'.$digits,
            'email' => $this->faker->safeEmail(),
            'notes' => null,
            'is_vip' => false,
        ];
    }
}
