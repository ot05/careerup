<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class CandidateFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Each candidate gets its own new user row with the role "candidate"
            "user_id" => User::factory()->state(["role" => "candidate"]),
            "city" => fake()->city(),
            "education" => fake()->randomElement(["Computer Science", "Business", "Engineering", "Marketing"]),
            "study_level" => fake()->randomElement(["Bachelor", "Master", "PhD"]),
            "cv_file" => null,
            "availability" => fake()->randomElement(["Immediately", "In 1 month", "In 3 months"]),
        ];
    }
}
