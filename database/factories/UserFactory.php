<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            "name" => fake()->name(),
            "email" => fake()->unique()->safeEmail(),
            // Every test account uses the password "password"
            "password" => Hash::make("password"),
            "phone" => fake()->numerify("06########"),
            "role" => "candidate",
            "account_status" => "active",
        ];
    }
}
