<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class AdministratorFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Each administrator gets its own new user row with the role "admin"
            "user_id" => User::factory()->state(["role" => "admin"]),
            "access_level" => "standard",
        ];
    }
}
