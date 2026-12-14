<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            "name" => fake()->unique()->randomElement([
                "IT and Development", "Marketing", "Finance", "Human Resources",
                "Engineering", "Sales", "Design", "Logistics",
            ]),
        ];
    }
}
