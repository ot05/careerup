<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Interview;
use App\Models\TimeSlot;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

// JSON interviews: recruiters schedule them, candidates and recruiters list them,
// and only the two people concerned can open the video room.
class InterviewController extends Controller
{
    // POST /api/applications/{application}/interviews (recruiters only)
    public function store(Request $request, Application $application)
    {
        $user = $request->user();

        // A recruiter can only schedule interviews for their own company's applications
        if ($application->offer->company_id != $user->recruiter->company_id) {
            abort(403, "This application does not belong to your company.");
        }

        $request->validate([
            "slot_date" => "required|date|after_or_equal:today",
            "start_time" => "required|date_format:H:i",
            "end_time" => "required|date_format:H:i|after:start_time",
            "notes" => "nullable|string",
        ]);

        try {
            $interview = DB::transaction(function () use ($request, $application, $user) {
                // Reuse the time slot if it already exists, otherwise create it.
                // Sharing slots is what makes the two CIF unique constraints useful.
                $timeSlot = TimeSlot::where("slot_date", $request->slot_date)
                    ->where("start_time", $request->start_time . ":00")
                    ->where("end_time", $request->end_time . ":00")
                    ->first();

                if ($timeSlot == null) {
                    $timeSlot = new TimeSlot();
                    $timeSlot->slot_date = $request->slot_date;
                    $timeSlot->start_time = $request->start_time . ":00";
                    $timeSlot->end_time = $request->end_time . ":00";
                    $timeSlot->save();
                }

                $interview = new Interview();
                $interview->application_id = $application->id;
                $interview->recruiter_id = $user->id;
                $interview->time_slot_id = $timeSlot->id;
                // Random, hard-to-guess name for the Jitsi video room
                $interview->room_name = "careerup-" . Str::lower(Str::random(16));
                $interview->status = "scheduled";
                $interview->notes = $request->notes;
                $interview->save();

                // The application is now at the interview stage
                $application->status = "interview";
                $application->save();

                return $interview;
            });
        } catch (UniqueConstraintViolationException $e) {
            // The database refused the insert: find which constraint was violated
            // and send a friendly message instead of a database error.
            // (The transaction was rolled back, so no time slot was left behind.)
            if (str_contains($e->getMessage(), "recruiter_id_time_slot_id")) {
                $message = "You already have an interview in this time slot. Please choose another time.";
            } elseif (str_contains($e->getMessage(), "application_id_time_slot_id")) {
                $message = "This application already has an interview in this time slot.";
            } else {
                $message = "This interview could not be scheduled. Please try again.";
            }

            return response()->json(["message" => $message], 422);
        }

        $interview->load("timeSlot");

        return response()->json([
            "message" => "Interview scheduled.",
            "interview" => $interview,
        ], 201);
    }

    // GET /api/interviews/{interview} (the candidate or the recruiter concerned)
    public function show(Request $request, Interview $interview)
    {
        $user = $request->user();

        // Business rule 5: only the recruiter running the interview
        // and the candidate who applied can access it (and its room_name)
        $isRecruiter = $user->id == $interview->recruiter_id;
        $isCandidate = $user->id == $interview->application->candidate_id;

        if (! $isRecruiter && ! $isCandidate) {
            abort(403, "You do not have access to this interview.");
        }

        $interview->load("timeSlot", "application.offer.company", "recruiter.user", "application.candidate.user");

        return response()->json($interview);
    }

    // GET /api/my/interviews (candidates only)
    public function myInterviews(Request $request)
    {
        $candidateId = $request->user()->id;

        $interviews = Interview::with("timeSlot", "application.offer.company", "recruiter.user")
            ->whereHas("application", function ($q) use ($candidateId) {
                $q->where("candidate_id", $candidateId);
            })
            ->get();

        return response()->json($this->sortByDate($interviews));
    }

    // GET /api/recruiter/interviews (recruiters only): interviews run by this recruiter
    public function recruiterInterviews(Request $request)
    {
        $interviews = Interview::with("timeSlot", "application.offer", "application.candidate.user")
            ->where("recruiter_id", $request->user()->id)
            ->get();

        return response()->json($this->sortByDate($interviews));
    }

    // Sorts interviews by the date and start time of their time slot (soonest first)
    private function sortByDate($interviews)
    {
        return $interviews->sortBy(function ($interview) {
            return $interview->timeSlot->slot_date . " " . $interview->timeSlot->start_time;
        })->values();
    }
}
