<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;

// JSON list of categories (used by the "publish an offer" form).
class CategoryController extends Controller
{
    // GET /api/categories
    public function index()
    {
        return response()->json(Category::orderBy("name")->get());
    }
}
