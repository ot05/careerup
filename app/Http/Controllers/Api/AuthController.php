<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use App\Models\Company;
use App\Models\Recruiter;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

// JSON authentication for the React app, with Sanctum tokens.
class AuthController extends Controller
{
    // POST /api/register
    public function register(Request $request)
    {
        // Same rules as the web registration: only candidates and recruiters can register,
        // and a recruiter must give the name of their company.
        $request->validate([
            "name" => "required|string|max:50",
            "email" => "required|email|max:100|unique:users,email",
            "password" => "required|string|min:8",
            "phone" => "nullable|string|max:15",
            "role" => "required|in:candidate,recruiter",
            "city" => "nullable|string|max:50",
            "company_name" => "required_if:role,recruiter|nullable|string|max:100",
            "job_title" => "nullable|string|max:50",
        ]);

        // The user row and its sub-type row are created together, or not at all
        // (business rule 1: a user has exactly one role).
        $user = DB::transaction(function () use ($request) {
            $user = new User();
            $user->name = $request->name;
            $user->email = $request->email;
            $user->password = Hash::make($request->password);
            $user->phone = $request->phone;
            $user->role = $request->role;
            $user->save();

            if ($user->role == "candidate") {
                $candidate = new Candidate();
                $candidate->user_id = $user->id;
                $candidate->city = $request->city;
                $candidate->save();
            } else {
                // A new company, not validated yet (admin_id and validated_at stay null)
                $company = new Company();
                $company->company_name = $request->company_name;
                $company->city = $request->city;
                $company->save();

                $recruiter = new Recruiter();
                $recruiter->user_id = $user->id;
                $recruiter->job_title = $request->job_title;
                $recruiter->company_id = $company->id;
                $recruiter->save();
            }

            return $user;
        });

        return response()->json([
            "message" => "Account created successfully.",
            "user" => $this->loadProfile($user),
            "token" => $user->createToken("careerup")->plainTextToken,
        ], 201);
    }

    // POST /api/login
    public function login(Request $request)
    {
        $request->validate([
            "email" => "required|email",
            "password" => "required|string",
        ]);

        $user = User::where("email", $request->email)->first();

        // Same message for an unknown email and a wrong password (do not reveal which one)
        if ($user == null || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                "email" => "The provided credentials are incorrect.",
            ]);
        }

        return response()->json([
            "message" => "Logged in successfully.",
            "user" => $this->loadProfile($user),
            "token" => $user->createToken("careerup")->plainTextToken,
        ]);
    }

    // POST /api/logout
    public function logout(Request $request)
    {
        // Delete only the token used for this request (other devices stay logged in)
        $request->user()->currentAccessToken()->delete();

        return response()->json(["message" => "Logged out successfully."]);
    }

    // GET /api/me
    public function me(Request $request)
    {
        return response()->json($this->loadProfile($request->user()));
    }

    // Loads the sub-type row that matches the role of the user.
    // The recruiter also gets its company (the React app shows a banner if it is not validated).
    private function loadProfile(User $user)
    {
        if ($user->role == "candidate") {
            $user->load("candidate");
        } elseif ($user->role == "recruiter") {
            $user->load("recruiter.company");
        } else {
            $user->load("administrator");
        }

        return $user;
    }
}
