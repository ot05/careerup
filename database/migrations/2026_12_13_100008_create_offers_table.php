<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: OFFER (super-type of INTERNSHIP, EMPLOYMENT and APPRENTICESHIP),
// with the associations PUBLISHES (COMPANY 0,n - OFFER 1,1) and BELONGS_TO (CATEGORY 0,n - OFFER 1,1)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("offers", function (Blueprint $table) {
            $table->id();
            // internship | employment | apprenticeship
            $table->string("offer_type", 20);
            $table->string("title", 100);
            $table->text("description");
            $table->text("missions")->nullable();
            $table->text("requirements")->nullable();
            $table->string("location", 50);
            $table->string("salary", 50)->nullable();
            $table->date("deadline")->nullable();
            // draft | published | suspended | closed
            $table->string("status", 20)->default("draft");
            $table->foreignId("company_id")->constrained("companies")->cascadeOnDelete();
            $table->foreignId("category_id")->constrained("categories")->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("offers");
    }
};
