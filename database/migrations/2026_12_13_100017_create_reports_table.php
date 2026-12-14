<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise association: REPORTS (CANDIDATE 0,n - OFFER 0,n), carrying the attributes "reason" and "state"
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("reports", function (Blueprint $table) {
            $table->foreignId("candidate_id")->constrained("candidates", "user_id")->cascadeOnDelete();
            $table->foreignId("offer_id")->constrained("offers")->cascadeOnDelete();
            $table->string("reason");
            // pending | processed
            $table->string("state", 20)->default("pending");
            $table->timestamps();
            // Composite primary key: a candidate reports each offer only once
            $table->primary(["candidate_id", "offer_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("reports");
    }
};
