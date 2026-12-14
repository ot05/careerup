<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise association: HIDES (CANDIDATE 0,n - OFFER 0,n)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("hidden_offers", function (Blueprint $table) {
            $table->foreignId("candidate_id")->constrained("candidates", "user_id")->cascadeOnDelete();
            $table->foreignId("offer_id")->constrained("offers")->cascadeOnDelete();
            $table->timestamps();
            // Composite primary key: a candidate links each offer only once
            $table->primary(["candidate_id", "offer_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("hidden_offers");
    }
};
