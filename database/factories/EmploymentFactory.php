<?php

namespace Database\Factories;

use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

class EmploymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Creates the parent offer with the matching type
            "offer_id" => Offer::factory()->state(["offer_type" => "employment"]),
            "contract_type" => fake()->randomElement(["CDI", "CDD"]),
            "required_experience" => fake()->randomElement(["None", "1 year", "2 years", "5 years"]),
        ];
    }
}
