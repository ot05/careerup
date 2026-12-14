<?php

namespace Database\Factories;

use App\Models\Administrator;
use Illuminate\Database\Eloquent\Factories\Factory;

class CompanyFactory extends Factory
{
    public function definition(): array
    {
        return [
            "company_name" => fake()->unique()->company(),
            "industry" => fake()->randomElement(["Software", "Finance", "Health", "Retail", "Energy"]),
            "description" => fake()->paragraph(),
            "logo" => null,
            "website" => fake()->url(),
            "city" => fake()->city(),
            // Seeded companies are already validated by an existing administrator
            "admin_id" => Administrator::inRandomOrder()->value("user_id"),
            "validated_at" => now(),
        ];
    }
}
