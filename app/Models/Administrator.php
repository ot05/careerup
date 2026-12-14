<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Sub-type ADMINISTRATOR of USER: its primary key "user_id" is also the foreign key to users.
class Administrator extends Model
{
    use HasFactory;

    protected $primaryKey = "user_id";
    public $incrementing = false;

    public function user()
    {
        return $this->belongsTo(User::class, "user_id");
    }

    // Association VALIDATES: companies.admin_id holds the administrator's user id
    public function validatedCompanies()
    {
        return $this->hasMany(Company::class, "admin_id");
    }
}
