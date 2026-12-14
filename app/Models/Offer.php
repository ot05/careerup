<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Super-type OFFER: the matching sub-type row depends on "offer_type"
// (internship, employment or apprenticeship).
class Offer extends Model
{
    use HasFactory;

    public function company()
    {
        return $this->belongsTo(Company::class, "company_id");
    }

    public function category()
    {
        return $this->belongsTo(Category::class, "category_id");
    }

    // Sub-type row when offer_type = "internship"
    public function internship()
    {
        return $this->hasOne(Internship::class, "offer_id");
    }

    // Sub-type row when offer_type = "employment"
    public function employment()
    {
        return $this->hasOne(Employment::class, "offer_id");
    }

    // Sub-type row when offer_type = "apprenticeship"
    public function apprenticeship()
    {
        return $this->hasOne(Apprenticeship::class, "offer_id");
    }

    // Association REQUIRES (link table offer_skill)
    public function skills()
    {
        return $this->belongsToMany(Skill::class, "offer_skill", "offer_id", "skill_id")
            ->withTimestamps();
    }

    public function applications()
    {
        return $this->hasMany(Application::class, "offer_id");
    }

    // Association FAVORITES (link table favorites)
    public function favoritedBy()
    {
        return $this->belongsToMany(Candidate::class, "favorites", "offer_id", "candidate_id")
            ->withTimestamps();
    }

    // Association HIDES (link table hidden_offers)
    public function hiddenBy()
    {
        return $this->belongsToMany(Candidate::class, "hidden_offers", "offer_id", "candidate_id")
            ->withTimestamps();
    }

    // Association REPORTS (link table reports)
    public function reportedBy()
    {
        return $this->belongsToMany(Candidate::class, "reports", "offer_id", "candidate_id")
            ->withPivot("reason", "state")
            ->withTimestamps();
    }
}
