<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    // Association VALIDATES: the administrator who validated the company (null if not validated)
    public function admin()
    {
        return $this->belongsTo(Administrator::class, "admin_id");
    }

    public function recruiters()
    {
        return $this->hasMany(Recruiter::class, "company_id");
    }

    public function offers()
    {
        return $this->hasMany(Offer::class, "company_id");
    }
}
