<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Sub-type APPRENTICESHIP of OFFER: its primary key "offer_id" is also the foreign key to offers.
class Apprenticeship extends Model
{
    use HasFactory;

    protected $primaryKey = "offer_id";
    public $incrementing = false;

    public function offer()
    {
        return $this->belongsTo(Offer::class, "offer_id");
    }
}
