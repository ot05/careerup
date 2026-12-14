<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\Request;

// JSON company management for administrators (association VALIDATES).
class AdminCompanyController extends Controller
{
    // GET /api/admin/companies
    public function index()
    {
        // In MySQL, NULL comes first in ascending order:
        // companies waiting for validation are listed first
        $companies = Company::withCount("recruiters", "offers")
            ->orderBy("validated_at")
            ->orderBy("company_name")
            ->get();

        return response()->json($companies);
    }

    // PATCH /api/admin/companies/{company}/validate
    public function validateCompany(Request $request, Company $company)
    {
        if ($company->validated_at != null) {
            return response()->json([
                "message" => "This company is already validated.",
            ], 422);
        }

        // Remember which administrator validated the company, and when
        $company->admin_id = $request->user()->id;
        $company->validated_at = now();
        $company->save();

        return response()->json([
            "message" => "Company validated. Its recruiters can now publish offers.",
            "company" => $company,
        ]);
    }
}
