<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: RECRUITER (sub-type of USER), with the association WORKS_FOR (RECRUITER 1,1 - COMPANY 1,n)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("recruiters", function (Blueprint $table) {
            // The primary key is also the foreign key to the super-type "users"
            $table->foreignId("user_id")->primary()->constrained("users")->cascadeOnDelete();
            $table->string("job_title", 50)->nullable();
            $table->foreignId("company_id")->constrained("companies")->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("recruiters");
    }
};
