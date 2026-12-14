<?php

namespace Database\Factories;

use App\Models\Application;
use App\Models\Recruiter;
use App\Models\TimeSlot;
use Illuminate\Database\Eloquent\Factories\Factory;

class InterviewFactory extends Factory
{
    public function definition(): array
    {
        return [
            "application_id" => Application::inRandomOrder()->value("id"),
            "recruiter_id" => Recruiter::inRandomOrder()->value("user_id"),
            // Each interview gets a new time slot, so the CIF unique constraints are respected
            "time_slot_id" => TimeSlot::factory(),
            "room_name" => fake()->unique()->bothify("careerup-room-####??"),
            "status" => "scheduled",
            "notes" => null,
        ];
    }
}
