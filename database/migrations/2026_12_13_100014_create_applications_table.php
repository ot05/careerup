<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: APPLICATION, with the associations SUBMITS (CANDIDATE 0,n - APPLICATION 1,1)
// and CONCERNS (OFFER 0,n - APPLICATION 1,1)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("applications", function (Blueprint $table) {
            $table->id();
            $table->foreignId("candidate_id")->constrained("candidates", "user_id")->cascadeOnDelete();
            $table->foreignId("offer_id")->constrained("offers")->cascadeOnDelete();
            $table->text("cover_letter");
            $table->string("cv_file");
            // sent | viewed | shortlisted | interview | accepted | rejected
            $table->string("status", 20)->default("sent");
            $table->timestamps();
            // Business rule: one application per candidate per offer
            $table->unique(["candidate_id", "offer_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("applications");
    }
};
