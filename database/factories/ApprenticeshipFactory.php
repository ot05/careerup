<?php

namespace Database\Factories;

use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

class ApprenticeshipFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Creates the parent offer with the matching type
            "offer_id" => Offer::factory()->state(["offer_type" => "apprenticeship"]),
            "schedule" => fake()->randomElement(["3 days company / 2 days school", "1 week / 1 week"]),
            "duration_months" => fake()->numberBetween(12, 24),
        ];
    }
}
