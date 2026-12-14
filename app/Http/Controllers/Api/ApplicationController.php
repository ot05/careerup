<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Offer;
use Illuminate\Http\Request;

// JSON applications: candidates apply and see their applications,
// recruiters see the applications received by their company and change their status.
class ApplicationController extends Controller
{
    // POST /api/offers/{offer}/apply (candidates only, multipart form)
    public function apply(Request $request, Offer $offer)
    {
        $user = $request->user();

        // A candidate can only apply to an offer that is visible to the public
        if ($offer->status != "published" || $offer->company->validated_at == null) {
            abort(404, "This offer does not exist or is no longer available.");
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
        ], [
            "cv_file.mimes" => "Your CV must be a PDF file.",
            "cv_file.max" => "Your CV must not be larger than 2 MB.",
        ]);

        // Saved on the private "local" disk (storage/app/private/cv), not in the public folder
        $path = $request->file("cv_file")->store("cv");

        $application = new Application();
        $application->candidate_id = $user->id;
        $application->offer_id = $offer->id;
        $application->cover_letter = $request->cover_letter;
        $application->cv_file = $path;
        $application->save();

        return response()->json([
            "message" => "Your application has been sent.",
            "application" => $application,
        ], 201);
    }

    // GET /api/my/applications (candidates only)
    public function myApplications(Request $request)
    {
        $applications = Application::with("offer.company")
            ->where("candidate_id", $request->user()->id)
            ->orderByDesc("created_at")
            ->get();

        return response()->json($applications);
    }

    // GET /api/recruiter/applications (recruiters only)
    public function recruiterApplications(Request $request)
    {
        $companyId = $request->user()->recruiter->company_id;

        // Applications whose offer belongs to the recruiter's company
        $applications = Application::with("offer", "candidate.user")
            ->whereHas("offer", function ($q) use ($companyId) {
                $q->where("company_id", $companyId);
            })
            ->orderByDesc("created_at")
            ->get();

        return response()->json($applications);
    }

    // PATCH /api/applications/{application}/status (recruiters only)
    public function updateStatus(Request $request, Application $application)
    {
        // A recruiter can only manage the applications sent to their own company's offers
        if ($application->offer->company_id != $request->user()->recruiter->company_id) {
            abort(403, "This application does not belong to your company.");
        }

        $request->validate([
            // The allowed values are the keys of Application::STATUSES
            "status" => "required|in:" . implode(",", array_keys(Application::STATUSES)),
        ]);

        $application->status = $request->status;
        $application->save();

        return response()->json([
            "message" => "Status updated to \"" . Application::STATUSES[$application->status] . "\".",
            "application" => $application,
        ]);
    }
}
