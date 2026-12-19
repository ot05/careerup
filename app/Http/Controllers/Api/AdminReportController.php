<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Support\Facades\DB;

// JSON report management for administrators (association REPORTS).
class AdminReportController extends Controller
{
    // GET /api/admin/reports: one row per report, pending reports first
    public function index()
    {
        $reports = DB::table("reports")
            ->join("offers", "offers.id", "=", "reports.offer_id")
            ->join("companies", "companies.id", "=", "offers.company_id")
            ->join("users", "users.id", "=", "reports.candidate_id")
            ->select(
                "reports.offer_id",
                "reports.candidate_id",
                "reports.reason",
                "reports.state",
                "reports.created_at",
                "offers.title as offer_title",
                "offers.status as offer_status",
                "companies.company_name",
                "users.name as candidate_name"
            )
            // "pending" comes before "processed" in alphabetical order
            ->orderBy("reports.state")
            ->orderByDesc("reports.created_at")
            ->get();

        return response()->json($reports);
    }

    // PATCH /api/admin/reports/{offer}/{candidateId}
    public function process(Offer $offer, $candidateId)
    {
        $updated = $offer->reportedBy()->updateExistingPivot($candidateId, ["state" => "processed"]);

        if ($updated == 0) {
            abort(404, "This report does not exist.");
        }

        return response()->json(["message" => "Report marked as processed."]);
    }

    // PATCH /api/admin/offers/{offer}/suspend
    public function suspendOffer(Offer $offer)
    {
        // The offer is suspended and all its reports are processed together, or not at all
        DB::transaction(function () use ($offer) {
            $offer->status = "suspended";
            $offer->save();

            DB::table("reports")
                ->where("offer_id", $offer->id)
                ->update(["state" => "processed", "updated_at" => now()]);
        });

        return response()->json([
            "message" => "Offer suspended. It is no longer visible to candidates and its reports are processed.",
        ]);
    }
}
