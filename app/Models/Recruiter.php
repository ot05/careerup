<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Sub-type RECRUITER of USER: its primary key "user_id" is also the foreign key to users.
class Recruiter extends Model
{
    use HasFactory;

    protected $primaryKey = "user_id";
    public $incrementing = false;

    public function user()
    {
        return $this->belongsTo(User::class, "user_id");
    }

    // Association WORKS_FOR: a recruiter works for exactly one company
    public function company()
    {
        return $this->belongsTo(Company::class, "company_id");
    }

    public function interviews()
    {
        return $this->hasMany(Interview::class, "recruiter_id");
    }
}
