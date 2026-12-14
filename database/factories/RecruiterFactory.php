<?php

namespace Database\Factories;

use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class RecruiterFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Each recruiter gets its own new user row with the role "recruiter"
            "user_id" => User::factory()->state(["role" => "recruiter"]),
            "job_title" => fake()->randomElement(["HR Manager", "Talent Acquisition", "Team Lead", "CTO"]),
            "company_id" => Company::inRandomOrder()->value("id"),
        ];
    }
}
