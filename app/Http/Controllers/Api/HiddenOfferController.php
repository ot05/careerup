<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;

// JSON hidden offers of the logged-in candidate (link table "hidden_offers").
class HiddenOfferController extends Controller
{
    // GET /api/my/hidden-offers
    public function index(Request $request)
    {
        $offers = $request->user()->candidate
            ->hiddenOffers()
            ->with("company", "category")
            ->orderByDesc("hidden_offers.created_at")
            ->get();

        return response()->json($offers);
    }

    // POST /api/offers/{offer}/hide
    public function store(Request $request, Offer $offer)
    {
        $candidate = $request->user()->candidate;

        // Business rule 4 (exclusion constraint): an offer cannot be both favorite and hidden,
        // so hiding an offer also removes it from the favorites
        $wasFavorite = $candidate->favoriteOffers()->detach($offer->id) > 0;

        // syncWithoutDetaching adds the link only if it does not exist yet
        $candidate->hiddenOffers()->syncWithoutDetaching([$offer->id]);

        $message = "Offer hidden. It will no longer appear in your search results.";
        if ($wasFavorite) {
            $message = "Offer hidden and removed from your favorites (an offer cannot be both saved and hidden).";
        }

        return response()->json(["message" => $message]);
    }

    // DELETE /api/offers/{offer}/hide
    public function destroy(Request $request, Offer $offer)
    {
        $request->user()->candidate->hiddenOffers()->detach($offer->id);

        return response()->json(["message" => "Offer shown again in your search results."]);
    }
}
