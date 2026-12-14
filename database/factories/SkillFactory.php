<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class SkillFactory extends Factory
{
    public function definition(): array
    {
        return [
            "name" => fake()->unique()->randomElement([
                "PHP", "Laravel", "JavaScript", "SQL", "Python", "Java",
                "Communication", "Teamwork", "English", "Excel", "Git", "Docker",
            ]),
        ];
    }
}
