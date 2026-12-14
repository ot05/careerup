<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: CANDIDATE (sub-type of USER)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("candidates", function (Blueprint $table) {
            // The primary key is also the foreign key to the super-type "users"
            $table->foreignId("user_id")->primary()->constrained("users")->cascadeOnDelete();
            $table->string("city", 50)->nullable();
            $table->string("education", 100)->nullable();
            $table->string("study_level", 50)->nullable();
            $table->string("cv_file")->nullable();
            $table->string("availability", 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("candidates");
    }
};
