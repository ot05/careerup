<?php

namespace App\Http\Controllers;

use App\Models\Apprenticeship;
use App\Models\Employment;
use App\Models\Internship;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OfferController extends Controller
{
    // GET /offers?keyword=...&city=...&type=...
    // Public list: only published offers whose company is validated.
    public function index(Request $request)
    {
        $request->validate([
            "keyword" => "nullable|string|max:100",
            "city" => "nullable|string|max:50",
            "type" => "nullable|in:internship,employment,apprenticeship",
        ]);

        $query = Offer::with("company", "category")
            ->where("status", "published")
            ->whereHas("company", function ($q) {
                $q->whereNotNull("validated_at");
            });

        // Keyword: searched in the title and the description
        if ($request->filled("keyword")) {
            $keyword = "%" . $request->keyword . "%";
            $query->where(function ($q) use ($keyword) {
                $q->where("title", "like", $keyword)
                    ->orWhere("description", "like", $keyword);
            });
        }

        if ($request->filled("city")) {
            $query->where("location", "like", "%" . $request->city . "%");
        }

        if ($request->filled("type")) {
            $query->where("offer_type", $request->type);
        }

        // 10 offers per page; withQueryString keeps the filters in the page links
        $offers = $query->orderByDesc("created_at")->paginate(10)->withQueryString();

        return response()->json($offers);
    }

    // GET /offers/{offer}
    public function show(Offer $offer)
    {
        // A draft, suspended or closed offer (or one from a company that is not validated)
        // is only visible to the recruiters of its own company.
        $isPublic = $offer->status == "published" && $offer->company->validated_at != null;
        $user = Auth::user();
        $isOwnRecruiter = $user && $user->role == "recruiter"
            && $user->recruiter->company_id == $offer->company_id;

        if (! $isPublic && ! $isOwnRecruiter) {
            abort(404);
        }

        // The sub-type relation has the same name as offer_type
        // ("internship", "employment" or "apprenticeship"), so we load the matching one.
        $offer->load("company", "category", "skills", $offer->offer_type);

        return response()->json($offer);
    }

    // POST /offers (recruiters only)
    public function store(Request $request)
    {
        $user = Auth::user();

        if ($user->role != "recruiter") {
            abort(403, "Only recruiters can create offers.");
        }

        // Business rule 2: the company must be validated before publishing offers
        $company = $user->recruiter->company;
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

            // Required skills (link table offer_skill)
            if ($request->filled("skills")) {
                $offer->skills()->attach($request->skills);
            }

            return $offer;
        });

        $offer->load("company", "category", "skills", $offer->offer_type);

        return response()->json([
            "message" => "Offer created successfully.",
            "offer" => $offer,
        ], 201);
    }

    // POST /offers/{offer}/favorite (candidates only)
    public function favorite(Offer $offer)
    {
        $candidate = $this->currentCandidate();

        // Business rule 4: an offer cannot be both favorite and hidden
        if ($candidate->hiddenOffers()->where("offers.id", $offer->id)->exists()) {
            return response()->json([
                "message" => "You cannot add a hidden offer to your favorites.",
            ], 422);
        }

        // syncWithoutDetaching adds the link only if it does not exist yet
        $candidate->favoriteOffers()->syncWithoutDetaching([$offer->id]);

        return response()->json(["message" => "Offer added to your favorites."]);
    }

    // POST /offers/{offer}/hide (candidates only)
    public function hide(Offer $offer)
    {
        $candidate = $this->currentCandidate();

        // Business rule 4: an offer cannot be both favorite and hidden
        if ($candidate->favoriteOffers()->where("offers.id", $offer->id)->exists()) {
            return response()->json([
                "message" => "You cannot hide an offer that is in your favorites.",
            ], 422);
        }

        $candidate->hiddenOffers()->syncWithoutDetaching([$offer->id]);

        return response()->json(["message" => "Offer hidden."]);
    }

    // Returns the candidate row of the logged-in user, or stops with 403
    private function currentCandidate()
    {
        $user = Auth::user();

        if ($user->role != "candidate") {
            abort(403, "Only candidates can do this action.");
        }

        return $user->candidate;
    }
}
