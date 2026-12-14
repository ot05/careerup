<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    use HasFactory;

    // Association HAS_SKILL (link table candidate_skill)
    public function candidates()
    {
        return $this->belongsToMany(Candidate::class, "candidate_skill", "skill_id", "candidate_id")
            ->withPivot("level")
            ->withTimestamps();
    }

    // Association REQUIRES (link table offer_skill)
    public function offers()
    {
        return $this->belongsToMany(Offer::class, "offer_skill", "skill_id", "offer_id")
            ->withTimestamps();
    }
}
