<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;

// JSON favorites of the logged-in candidate (link table "favorites").
class FavoriteController extends Controller
{
    // GET /api/my/favorites
    public function index(Request $request)
    {
        $offers = $request->user()->candidate
            ->favoriteOffers()
            ->with("company", "category")
            ->orderByDesc("favorites.created_at")
            ->get();

        return response()->json($offers);
    }

    // POST /api/offers/{offer}/favorite
    public function store(Request $request, Offer $offer)
    {
        $candidate = $request->user()->candidate;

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

    // DELETE /api/offers/{offer}/favorite
    public function destroy(Request $request, Offer $offer)
    {
        $request->user()->candidate->favoriteOffers()->detach($offer->id);

        return response()->json(["message" => "Offer removed from your favorites."]);
    }
}
