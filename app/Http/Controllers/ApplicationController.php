<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ApplicationController extends Controller
{
    // POST /offers/{offer}/apply (candidates only)
    public function store(Request $request, Offer $offer)
    {
        $user = Auth::user();

        if ($user->role != "candidate") {
            abort(403, "Only candidates can apply to offers.");
        }

        // A candidate can only apply to an offer that is visible to the public
        if ($offer->status != "published" || $offer->company->validated_at == null) {
            abort(404);
        }

        // Business rule 3: one application per candidate per offer
        // (also protected in the database by UNIQUE(candidate_id, offer_id))
        $alreadyApplied = Application::where("candidate_id", $user->id)
            ->where("offer_id", $offer->id)
            ->exists();

        if ($alreadyApplied) {
            return response()->json([
                "message" => "You have already applied to this offer.",
            ], 422);
        }

        $request->validate([
            "cover_letter" => "required|string",
            // PDF only, 2 MB maximum (the size is in kilobytes)
            "cv_file" => "required|file|mimes:pdf|max:2048",
        ]);

        // store("cv") saves the file on the private "local" disk (storage/app/private/cv),
        // so CVs cannot be downloaded from the public folder
        $path = $request->file("cv_file")->store("cv");

        $application = new Application();
        $application->candidate_id = $user->id;
        $application->offer_id = $offer->id;
        $application->cover_letter = $request->cover_letter;
        $application->cv_file = $path;
        $application->save();

        return response()->json([
            "message" => "Application sent successfully.",
            "application" => $application,
        ], 201);
    }

    // PATCH /applications/{application}/status (recruiters only)
    public function updateStatus(Request $request, Application $application)
    {
        $user = Auth::user();

        if ($user->role != "recruiter") {
            abort(403, "Only recruiters can change the status of an application.");
        }

        // A recruiter can only manage the applications sent to their own company's offers
        if ($application->offer->company_id != $user->recruiter->company_id) {
            abort(403, "This application does not belong to your company.");
        }

        $request->validate([
            // The allowed values are the keys of Application::STATUSES
            "status" => "required|in:" . implode(",", array_keys(Application::STATUSES)),
        ]);

        $application->status = $request->status;
        $application->save();

        return response()->json([
            "message" => "Application status updated to \"" . Application::STATUSES[$application->status] . "\".",
            "application" => $application,
        ]);
    }
}
