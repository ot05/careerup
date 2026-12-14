<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: INTERNSHIP (sub-type of OFFER)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("internships", function (Blueprint $table) {
            // The primary key is also the foreign key to the super-type "offers"
            $table->foreignId("offer_id")->primary()->constrained("offers")->cascadeOnDelete();
            $table->tinyInteger("duration_months");
            $table->boolean("agreement_required")->default(false);
            $table->string("required_study_level", 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("internships");
    }
};
