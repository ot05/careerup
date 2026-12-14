<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: ALERT, with the association CREATES (CANDIDATE 0,n - ALERT 1,1)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("alerts", function (Blueprint $table) {
            $table->id();
            $table->foreignId("candidate_id")->constrained("candidates", "user_id")->cascadeOnDelete();
            $table->string("keywords", 100)->nullable();
            $table->string("city", 50)->nullable();
            $table->string("offer_type", 20)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("alerts");
    }
};
