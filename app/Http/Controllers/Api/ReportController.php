<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;

// JSON reports sent by the logged-in candidate (link table "reports").
class ReportController extends Controller
{
    // Reasons a candidate can choose (labels in frontend/src/utils/labels.js)
    const REASONS = ["fake", "misleading", "discriminatory", "unavailable", "other"];

    // GET /api/my/reports
    public function index(Request $request)
    {
        $reports = $request->user()->candidate
            ->reportedOffers()
            ->orderByDesc("reports.created_at")
            ->get()
            ->map(function ($offer) {
                return [
                    "offer_id" => $offer->id,
                    "reason" => $offer->pivot->reason,
                    "state" => $offer->pivot->state,
                    "created_at" => $offer->pivot->created_at,
                ];
            });

        return response()->json($reports);
    }

    // POST /api/offers/{offer}/report
    public function store(Request $request, Offer $offer)
    {
        $request->validate([
            "reason" => "required|in:" . implode(",", self::REASONS),
            "details" => "nullable|string|max:200",
        ]);

        $candidate = $request->user()->candidate;

        // A candidate reports each offer only once (composite primary key)
        if ($candidate->reportedOffers()->where("offers.id", $offer->id)->exists()) {
            return response()->json([
                "message" => "You have already reported this offer. Our team will review it.",
            ], 422);
        }

        // The details are stored with the reason: "reason: details"
        $reason = $request->reason;
        if ($request->filled("details")) {
            $reason = $reason . ": " . trim($request->details);
        }

        $candidate->reportedOffers()->attach($offer->id, [
            "reason" => $reason,
            "state" => "pending",
        ]);

        return response()->json([
            "message" => "Thank you. Your report was sent and will be reviewed by an administrator.",
        ], 201);
    }
}
