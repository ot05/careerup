<?php

namespace App\Http\Controllers;

use App\Models\Interview;
use Illuminate\Support\Facades\Auth;

class InterviewController extends Controller
{
    // GET /interviews/{interview}
    public function show(Interview $interview)
    {
        $user = Auth::user();

        // Business rule 5: only the recruiter running the interview
        // and the candidate who applied can access it
        $isRecruiter = $user->id == $interview->recruiter_id;
        $isCandidate = $user->id == $interview->application->candidate_id;

        if (! $isRecruiter && ! $isCandidate) {
            abort(403, "You do not have access to this interview.");
        }

        $interview->load("application.offer", "recruiter.user", "timeSlot");

        return response()->json($interview);
    }
}
