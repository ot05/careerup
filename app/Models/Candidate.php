<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Sub-type CANDIDATE of USER: its primary key "user_id" is also the foreign key to users.
class Candidate extends Model
{
    use HasFactory;

    protected $primaryKey = "user_id";
    public $incrementing = false;

    public function user()
    {
        return $this->belongsTo(User::class, "user_id");
    }

    public function applications()
    {
        return $this->hasMany(Application::class, "candidate_id");
    }

    public function alerts()
    {
        return $this->hasMany(Alert::class, "candidate_id");
    }

    // Association HAS_SKILL (link table candidate_skill, with the attribute "level")
    public function skills()
    {
        return $this->belongsToMany(Skill::class, "candidate_skill", "candidate_id", "skill_id")
            ->withPivot("level")
            ->withTimestamps();
    }

    // Association FAVORITES (link table favorites)
    public function favoriteOffers()
    {
        return $this->belongsToMany(Offer::class, "favorites", "candidate_id", "offer_id")
            ->withTimestamps();
    }

    // Association HIDES (link table hidden_offers)
    public function hiddenOffers()
    {
        return $this->belongsToMany(Offer::class, "hidden_offers", "candidate_id", "offer_id")
            ->withTimestamps();
    }

    // Association REPORTS (link table reports, with the attributes "reason" and "state")
    public function reportedOffers()
    {
        return $this->belongsToMany(Offer::class, "reports", "candidate_id", "offer_id")
            ->withPivot("reason", "state")
            ->withTimestamps();
    }
}
