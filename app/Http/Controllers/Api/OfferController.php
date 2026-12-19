<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Apprenticeship;
use App\Models\Employment;
use App\Models\Internship;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// JSON offers: public list and detail, creation and list for recruiters.
class OfferController extends Controller
{
    // Relations sent with every offer: company, category and the three possible
    // sub-types (only the one matching offer_type is not null)
    const RELATIONS = ["company", "category", "internship", "employment", "apprenticeship"];

    // GET /api/offers?q=...&location=...&type=...
    public function index(Request $request)
    {
        $request->validate([
            "q" => "nullable|string|max:100",
            "location" => "nullable|string|max:50",
            "type" => "nullable|in:internship,employment,apprenticeship",
        ]);

        // Only published offers whose company is validated
        $query = Offer::with(self::RELATIONS)
            ->where("status", "published")
            ->whereHas("company", function ($q) {
                $q->whereNotNull("validated_at");
            });

        // This route is public, so we read the token ourselves (the user may be a guest).
        // A logged-in candidate does not see the offers they hid.
        $user = $request->user("sanctum");
        if ($user && $user->role == "candidate") {
            $query->whereDoesntHave("hiddenBy", function ($q) use ($user) {
                $q->where("hidden_offers.candidate_id", $user->id);
            });
        }

        // Keyword: searched in the title and the description
        if ($request->filled("q")) {
            $keyword = "%" . $request->q . "%";
            $query->where(function ($q) use ($keyword) {
                $q->where("title", "like", $keyword)
                    ->orWhere("description", "like", $keyword);
            });
        }

        if ($request->filled("location")) {
            $query->where("location", "like", "%" . $request->location . "%");
        }

        if ($request->filled("type")) {
            $query->where("offer_type", $request->type);
        }

        return response()->json(
            $query->orderByDesc("created_at")->paginate(10)->withQueryString()
        );
    }

    // GET /api/offers/{offer}
    public function show(Request $request, Offer $offer)
    {
        // This route is public, so we read the token ourselves (the user may be a guest)
        $user = $request->user("sanctum");

        // A draft, suspended or closed offer (or one from a company that is not validated)
        // is only visible to the recruiters of its own company.
        $isPublic = $offer->status == "published" && $offer->company->validated_at != null;
        $isOwnRecruiter = $user && $user->role == "recruiter"
            && $user->recruiter->company_id == $offer->company_id;

        if (! $isPublic && ! $isOwnRecruiter) {
            abort(404, "This offer does not exist or is no longer available.");
        }

        $offer->load(self::RELATIONS);
        $offer->load("skills");

        return response()->json($offer);
    }

    // POST /api/offers (recruiters only)
    public function store(Request $request)
    {
        // Business rule 2: the company must be validated before publishing offers
        $company = $request->user()->recruiter->company;
        if ($company->validated_at == null) {
            abort(403, "Your company must be validated by an administrator before publishing offers.");
        }

        $request->validate([
            // Fields of the super-type "offers"
            "offer_type" => "required|in:internship,employment,apprenticeship",
            "title" => "required|string|max:100",
            "description" => "required|string",
            "missions" => "nullable|string",
            "requirements" => "nullable|string",
            "location" => "required|string|max:50",
            "salary" => "nullable|string|max:50",
            "deadline" => "nullable|date|after:today",
            "status" => "nullable|in:draft,published",
            "category_id" => "required|exists:categories,id",
            "skills" => "nullable|array",
            "skills.*" => "exists:skills,id",
            // Fields of the sub-types, required only for the matching type
            "duration_months" => "required_if:offer_type,internship,apprenticeship|nullable|integer|min:1|max:36",
            "agreement_required" => "nullable|boolean",
            "required_study_level" => "nullable|string|max:50",
            "contract_type" => "required_if:offer_type,employment|nullable|in:CDI,CDD",
            "required_experience" => "nullable|string|max:50",
            "schedule" => "required_if:offer_type,apprenticeship|nullable|string|max:50",
        ]);

        // The offer row and its sub-type row are created together, or not at all
        $offer = DB::transaction(function () use ($request, $company) {
            $offer = new Offer();
            $offer->offer_type = $request->offer_type;
            $offer->title = $request->title;
            $offer->description = $request->description;
            $offer->missions = $request->missions;
            $offer->requirements = $request->requirements;
            $offer->location = $request->location;
            $offer->salary = $request->salary;
            $offer->deadline = $request->deadline;
            $offer->status = $request->input("status", "draft");
            $offer->company_id = $company->id;
            $offer->category_id = $request->category_id;
            $offer->save();

            // Sub-type row: its primary key is the id of the offer
            if ($offer->offer_type == "internship") {
                $internship = new Internship();
                $internship->offer_id = $offer->id;
                $internship->duration_months = $request->duration_months;
                $internship->agreement_required = $request->boolean("agreement_required");
                $internship->required_study_level = $request->required_study_level;
                $internship->save();
            } elseif ($offer->offer_type == "employment") {
                $employment = new Employment();
                $employment->offer_id = $offer->id;
                $employment->contract_type = $request->contract_type;
                $employment->required_experience = $request->required_experience;
                $employment->save();
            } else {
                $apprenticeship = new Apprenticeship();
                $apprenticeship->offer_id = $offer->id;
                $apprenticeship->schedule = $request->schedule;
                $apprenticeship->duration_months = $request->duration_months;
                $apprenticeship->save();
            }

            if ($request->filled("skills")) {
                $offer->skills()->attach($request->skills);
            }

            return $offer;
        });

        $offer->load(self::RELATIONS);

        return response()->json([
            "message" => "Offer created successfully.",
            "offer" => $offer,
        ], 201);
    }

    // GET /api/recruiter/offers (recruiters only): every offer of the recruiter's company
    public function recruiterOffers(Request $request)
    {
        $offers = Offer::with(self::RELATIONS)
            ->withCount("applications")
            ->where("company_id", $request->user()->recruiter->company_id)
            ->orderByDesc("created_at")
            ->get();

        return response()->json($offers);
    }
}
