<?php

namespace Database\Factories;

use App\Models\Application;
use App\Models\Candidate;
use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

class ApplicationFactory extends Factory
{
    public function definition(): array
    {
        return [
            "candidate_id" => Candidate::inRandomOrder()->value("user_id"),
            "offer_id" => Offer::inRandomOrder()->value("id"),
            "cover_letter" => fake()->paragraph(),
            // Fake path: seeded applications have no real file
            "cv_file" => "cv/sample.pdf",
            "status" => fake()->randomElement(array_keys(Application::STATUSES)),
        ];
    }
}
