<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: APPRENTICESHIP (sub-type of OFFER)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("apprenticeships", function (Blueprint $table) {
            // The primary key is also the foreign key to the super-type "offers"
            $table->foreignId("offer_id")->primary()->constrained("offers")->cascadeOnDelete();
            $table->string("schedule", 50);
            $table->tinyInteger("duration_months");
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("apprenticeships");
    }
};
