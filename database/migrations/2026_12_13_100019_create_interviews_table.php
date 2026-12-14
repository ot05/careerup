<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise association: INTERVIEW (APPLICATION 0,n - RECRUITER 0,n - TIME_SLOT 0,n),
// turned into an entity with its own id because it carries attributes and is referenced
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("interviews", function (Blueprint $table) {
            $table->id();
            $table->foreignId("application_id")->constrained("applications")->cascadeOnDelete();
            $table->foreignId("recruiter_id")->constrained("recruiters", "user_id")->restrictOnDelete();
            $table->foreignId("time_slot_id")->constrained("time_slots")->restrictOnDelete();
            // Name of the video room used for the interview
            $table->string("room_name", 50)->unique();
            $table->string("status", 20)->default("scheduled");
            $table->text("notes")->nullable();
            $table->timestamps();

            // CIF 1: a recruiter cannot run two interviews in the same time slot
            $table->unique(["recruiter_id", "time_slot_id"]);
            // CIF 2: an application cannot have two recruiters in the same time slot
            $table->unique(["application_id", "time_slot_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("interviews");
    }
};
