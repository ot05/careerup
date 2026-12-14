<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Models\Company;
use App\Models\Recruiter;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

// Hand-written session authentication: register, login and logout.
class AuthController extends Controller
{
    // POST /register
    public function register(Request $request)
    {
        // Only candidates and recruiters can register themselves (admins are created by the seeder).
        // A recruiter must also give the name of their company.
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

        // The user row and its sub-type row are created together:
        // if one insert fails, nothing is saved (business rule 1: exactly one role).
        $user = DB::transaction(function () use ($request) {
            $user = new User();
            $user->name = $request->name;
            $user->email = $request->email;
            $user->password = Hash::make($request->password);
            $user->phone = $request->phone;
            $user->role = $request->role;
            $user->save();

            if ($user->role == "candidate") {
                // Sub-type row in "candidates"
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

                // Sub-type row in "recruiters", linked to the new company
                $recruiter = new Recruiter();
                $recruiter->user_id = $user->id;
                $recruiter->job_title = $request->job_title;
                $recruiter->company_id = $company->id;
                $recruiter->save();
            }

            return $user;
        });

        // Log the new user in and protect against session fixation
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            "message" => "Account created successfully.",
            "user" => $user,
        ], 201);
    }

    // POST /login
    public function login(Request $request)
    {
        $credentials = $request->validate([
            "email" => "required|email",
            "password" => "required|string",
        ]);

        // Auth::attempt checks the email and the hashed password
        if (! Auth::attempt($credentials)) {
            return response()->json([
                "message" => "The provided credentials are incorrect.",
            ], 422);
        }

        $request->session()->regenerate();

        return response()->json([
            "message" => "Logged in successfully.",
            "user" => Auth::user(),
        ]);
    }

    // POST /logout
    public function logout(Request $request)
    {
        Auth::logout();

        // Destroy the session and create a new CSRF token
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            "message" => "Logged out successfully.",
        ]);
    }
}
