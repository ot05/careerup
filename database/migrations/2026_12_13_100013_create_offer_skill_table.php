<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise association: REQUIRES (OFFER 0,n - SKILL 0,n)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("offer_skill", function (Blueprint $table) {
            $table->foreignId("offer_id")->constrained("offers")->cascadeOnDelete();
            $table->foreignId("skill_id")->constrained("skills")->cascadeOnDelete();
            $table->timestamps();
            // Composite primary key: an offer requires each skill only once
            $table->primary(["offer_id", "skill_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("offer_skill");
    }
};
