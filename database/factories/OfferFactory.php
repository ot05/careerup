<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Company;
use Illuminate\Database\Eloquent\Factories\Factory;

class OfferFactory extends Factory
{
    public function definition(): array
    {
        return [
            "offer_type" => fake()->randomElement(["internship", "employment", "apprenticeship"]),
            "title" => fake()->randomElement([
                "Web Developer", "Data Analyst", "Marketing Assistant",
                "Accountant", "Network Technician", "UX Designer",
            ]),
            "description" => fake()->paragraph(),
            "missions" => fake()->paragraph(),
            "requirements" => fake()->sentence(),
            "location" => fake()->city(),
            "salary" => fake()->numberBetween(3, 15) . "000 MAD / month",
            "deadline" => fake()->dateTimeBetween("+1 week", "+3 months")->format("Y-m-d"),
            "status" => "published",
            "company_id" => Company::inRandomOrder()->value("id"),
            "category_id" => Category::inRandomOrder()->value("id"),
        ];
    }
}
