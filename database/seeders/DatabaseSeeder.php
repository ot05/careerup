<?php

namespace Database\Seeders;

use App\Models\Administrator;
use App\Models\Application;
use App\Models\Apprenticeship;
use App\Models\Candidate;
use App\Models\Category;
use App\Models\Company;
use App\Models\Employment;
use App\Models\Internship;
use App\Models\Interview;
use App\Models\Offer;
use App\Models\Recruiter;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. One administrator (user row + administrator sub-type row)
        $user = new User();
        $user->name = "Admin CareerUp";
        $user->email = "admin@careerup.test";
        $user->password = Hash::make("password");
        $user->role = "admin";
        $user->save();

        $admin = new Administrator();
        $admin->user_id = $user->id;
        $admin->access_level = "super";
        $admin->save();

        // 2. Reference data
        Category::factory(6)->create();
        Skill::factory(8)->create();

        // 3. Five validated companies (validated by the admin above)
        $companies = Company::factory(5)->create();

        // 4. Eight recruiters, spread over the companies so that each company has at least one.
        //    The first one has a known email to log in with.
        for ($i = 0; $i < 8; $i++) {
            $userState = ["role" => "recruiter"];
            if ($i == 0) {
                $userState["email"] = "recruiter@careerup.test";
            }

            Recruiter::factory()->create([
                "user_id" => User::factory()->create($userState)->id,
                "company_id" => $companies[$i % 5]->id,
            ]);
        }

        // 5. Ten candidates, the first one with a known email
        Candidate::factory()->create([
            "user_id" => User::factory()->create([
                "role" => "candidate",
                "email" => "candidate@careerup.test",
            ])->id,
        ]);
        Candidate::factory(9)->create();

        // 6. Fifteen offers, each with its matching sub-type row and 3 required skills
        for ($i = 0; $i < 15; $i++) {
            $type = fake()->randomElement(["internship", "employment", "apprenticeship"]);
            $offer = Offer::factory()->create(["offer_type" => $type]);

            if ($type == "internship") {
                Internship::factory()->create(["offer_id" => $offer->id]);
            } elseif ($type == "employment") {
                Employment::factory()->create(["offer_id" => $offer->id]);
            } else {
                Apprenticeship::factory()->create(["offer_id" => $offer->id]);
            }

            $offer->skills()->attach(Skill::inRandomOrder()->limit(3)->pluck("id"));
        }

        // 7. Two applications per candidate, on two different offers
        //    (respects the UNIQUE(candidate_id, offer_id) constraint)
        foreach (Candidate::all() as $candidate) {
            $offerIds = Offer::inRandomOrder()->limit(2)->pluck("id");

            foreach ($offerIds as $offerId) {
                Application::factory()->create([
                    "candidate_id" => $candidate->user_id,
                    "offer_id" => $offerId,
                ]);
            }
        }

        // 8. Five interviews on five different applications, each on a new time slot.
        //    The interviewer is a recruiter of the company that published the offer.
        $applications = Application::with("offer")->inRandomOrder()->limit(5)->get();

        foreach ($applications as $application) {
            $recruiterId = Recruiter::where("company_id", $application->offer->company_id)
                ->inRandomOrder()
                ->value("user_id");

            Interview::factory()->create([
                "application_id" => $application->id,
                "recruiter_id" => $recruiterId,
            ]);

            // The application is now at the interview stage
            $application->status = "interview";
            $application->save();
        }
    }
}
