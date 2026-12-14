<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Association INTERVIEW between APPLICATION, RECRUITER and TIME_SLOT
class Interview extends Model
{
    use HasFactory;

    public function application()
    {
        return $this->belongsTo(Application::class, "application_id");
    }

    public function recruiter()
    {
        return $this->belongsTo(Recruiter::class, "recruiter_id");
    }

    public function timeSlot()
    {
        return $this->belongsTo(TimeSlot::class, "time_slot_id");
    }
}
