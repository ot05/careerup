<?php

// JSON API used by the React app. Every URL here starts with /api.
// Logged-in requests send the header "Authorization: Bearer <Sanctum token>".

use App\Http\Controllers\Api\AdminCompanyController;
use App\Http\Controllers\Api\AdminReportController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\HiddenOfferController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

// Public routes (guests are allowed)
Route::get("/offers", [OfferController::class, "index"]);
Route::get("/offers/{offer}", [OfferController::class, "show"]);
Route::get("/categories", [CategoryController::class, "index"]);
Route::post("/register", [AuthController::class, "register"]);
Route::post("/login", [AuthController::class, "login"]);

// Routes for every logged-in user
Route::middleware("auth:sanctum")->group(function () {
    Route::post("/logout", [AuthController::class, "logout"]);
    Route::get("/me", [AuthController::class, "me"]);

    // Interview room: the controller checks that the user is the candidate or the recruiter concerned
    Route::get("/interviews/{interview}", [InterviewController::class, "show"]);

    // Candidates only
    Route::middleware("role:candidate")->group(function () {
        Route::post("/offers/{offer}/apply", [ApplicationController::class, "apply"]);
        Route::get("/my/applications", [ApplicationController::class, "myApplications"]);
        Route::get("/my/interviews", [InterviewController::class, "myInterviews"]);
        Route::get("/my/favorites", [FavoriteController::class, "index"]);
        Route::post("/offers/{offer}/favorite", [FavoriteController::class, "store"]);
        Route::delete("/offers/{offer}/favorite", [FavoriteController::class, "destroy"]);
        Route::get("/my/hidden-offers", [HiddenOfferController::class, "index"]);
        Route::post("/offers/{offer}/hide", [HiddenOfferController::class, "store"]);
        Route::delete("/offers/{offer}/hide", [HiddenOfferController::class, "destroy"]);
        Route::get("/my/reports", [ReportController::class, "index"]);
        Route::post("/offers/{offer}/report", [ReportController::class, "store"]);
    });

    // Recruiters only
    Route::middleware("role:recruiter")->group(function () {
        Route::post("/offers", [OfferController::class, "store"]);
        Route::get("/recruiter/offers", [OfferController::class, "recruiterOffers"]);
        Route::get("/recruiter/applications", [ApplicationController::class, "recruiterApplications"]);
        Route::patch("/applications/{application}/status", [ApplicationController::class, "updateStatus"]);
        Route::post("/applications/{application}/interviews", [InterviewController::class, "store"]);
        Route::get("/recruiter/interviews", [InterviewController::class, "recruiterInterviews"]);
    });

    // Administrators only
    Route::middleware("role:admin")->group(function () {
        Route::get("/admin/companies", [AdminCompanyController::class, "index"]);
        Route::patch("/admin/companies/{company}/validate", [AdminCompanyController::class, "validateCompany"]);
        Route::get("/admin/reports", [AdminReportController::class, "index"]);
        Route::patch("/admin/reports/{offer}/{candidateId}", [AdminReportController::class, "process"]);
        Route::patch("/admin/offers/{offer}/suspend", [AdminReportController::class, "suspendOffer"]);
    });
});
