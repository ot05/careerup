<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Merise entity: COMPANY, with the association VALIDATES (ADMINISTRATOR 0,n - COMPANY 0,1)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create("companies", function (Blueprint $table) {
            $table->id();
            $table->string("company_name", 100);
            $table->string("industry", 50)->nullable();
            $table->text("description")->nullable();
            $table->string("logo")->nullable();
            $table->string("website", 100)->nullable();
            $table->string("city", 50)->nullable();
            // Administrator who validated the company (null while not validated)
            $table->foreignId("admin_id")->nullable()->constrained("users")->nullOnDelete();
            $table->timestamp("validated_at")->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("companies");
    }
};
