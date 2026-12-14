<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\InterviewController;
use App\Http\Controllers\OfferController;
use Illuminate\Support\Facades\Route;

Route::get("/", function () {
    return response()->json(["message" => "Welcome to the CareerUp API."]);
});

// Temporary helper for Postman: returns a CSRF token to send in the "X-CSRF-TOKEN" header
// of every POST / PATCH request (Laravel refuses web forms without it).
Route::get("/csrf-token", function () {
    return response()->json(["token" => csrf_token()]);
});

// Authentication (guests only for register and login)
Route::middleware("guest")->group(function () {
    Route::post("/register", [AuthController::class, "register"]);
    // Named "login" because Laravel uses this name when a guest hits a protected route
    Route::post("/login", [AuthController::class, "login"])->name("login");
});

// Public offer pages (visitors do not need an account)
Route::get("/offers", [OfferController::class, "index"]);
Route::get("/offers/{offer}", [OfferController::class, "show"]);

// Everything below needs a logged-in user
Route::middleware("auth")->group(function () {
    Route::post("/logout", [AuthController::class, "logout"]);

    // Offers: recruiters create, candidates favorite or hide
    Route::post("/offers", [OfferController::class, "store"]);
    Route::post("/offers/{offer}/favorite", [OfferController::class, "favorite"]);
    Route::post("/offers/{offer}/hide", [OfferController::class, "hide"]);

    // Applications: candidates apply, recruiters change the status
    Route::post("/offers/{offer}/apply", [ApplicationController::class, "store"]);
    Route::patch("/applications/{application}/status", [ApplicationController::class, "updateStatus"]);

    // Interviews: only the candidate and the recruiter concerned
    Route::get("/interviews/{interview}", [InterviewController::class, "show"]);
});
