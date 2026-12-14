<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    // Every possible status of an application (database value => English label)
    const STATUSES = [
        "sent" => "Sent",
        "viewed" => "Viewed",
        "shortlisted" => "Shortlisted",
        "interview" => "Interview",
        "accepted" => "Accepted",
        "rejected" => "Rejected",
    ];

    public function candidate()
    {
        return $this->belongsTo(Candidate::class, "candidate_id");
    }

    public function offer()
    {
        return $this->belongsTo(Offer::class, "offer_id");
    }

    public function interviews()
    {
        return $this->hasMany(Interview::class, "application_id");
    }
}
