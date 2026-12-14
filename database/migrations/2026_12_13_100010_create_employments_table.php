<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: EMPLOYMENT (sub-type of OFFER)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("employments", function (Blueprint $table) {
            // The primary key is also the foreign key to the super-type "offers"
            $table->foreignId("offer_id")->primary()->constrained("offers")->cascadeOnDelete();
            // CDI | CDD
            $table->string("contract_type", 20);
            $table->string("required_experience", 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("employments");
    }
};
