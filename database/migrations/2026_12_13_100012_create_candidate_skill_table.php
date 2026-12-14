<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise association: HAS_SKILL (CANDIDATE 0,n - SKILL 0,n), carrying the attribute "level"
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("candidate_skill", function (Blueprint $table) {
            $table->foreignId("candidate_id")->constrained("candidates", "user_id")->cascadeOnDelete();
            $table->foreignId("skill_id")->constrained("skills")->cascadeOnDelete();
            $table->string("level", 20)->nullable();
            $table->timestamps();
            // Composite primary key: a candidate has each skill only once
            $table->primary(["candidate_id", "skill_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("candidate_skill");
    }
};
