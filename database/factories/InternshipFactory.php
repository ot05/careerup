<?php

namespace Database\Factories;

use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

class InternshipFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Creates the parent offer with the matching type
            "offer_id" => Offer::factory()->state(["offer_type" => "internship"]),
            "duration_months" => fake()->numberBetween(1, 6),
            "agreement_required" => fake()->boolean(),
            "required_study_level" => fake()->randomElement(["Bachelor", "Master"]),
        ];
    }
}
