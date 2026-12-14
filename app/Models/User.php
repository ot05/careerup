<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

// Super-type USER: every account (candidate, recruiter or admin).
// It extends Authenticatable so that Auth::attempt() can log users in,
// and uses HasApiTokens so that the React app can log in with a Sanctum token.
class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    // Never send the password hash in JSON responses
    protected $hidden = ["password"];

    // Sub-type row when the role is "candidate"
    public function candidate()
    {
        return $this->hasOne(Candidate::class, "user_id");
    }

    // Sub-type row when the role is "recruiter"
    public function recruiter()
    {
        return $this->hasOne(Recruiter::class, "user_id");
    }

    // Sub-type row when the role is "admin"
    public function administrator()
    {
        return $this->hasOne(Administrator::class, "user_id");
    }

    // Notifications received by the user
    public function appNotifications()
    {
        return $this->hasMany(AppNotification::class, "user_id");
    }
}
