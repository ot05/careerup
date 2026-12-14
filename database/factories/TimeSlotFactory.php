<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class TimeSlotFactory extends Factory
{
    public function definition(): array
    {
        // A one-hour slot between 09:00 and 17:00
        $hour = fake()->numberBetween(9, 16);

        return [
            "slot_date" => fake()->dateTimeBetween("+1 day", "+1 month")->format("Y-m-d"),
            "start_time" => sprintf("%02d:00:00", $hour),
            "end_time" => sprintf("%02d:00:00", $hour + 1),
        ];
    }
}
