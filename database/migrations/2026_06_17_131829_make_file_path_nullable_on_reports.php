<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('destruction_reports', function (Blueprint $table) {
            $table->string('file_path')->nullable()->change();
        });

        Schema::table('transfer_reports', function (Blueprint $table) {
            $table->string('file_path')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('destruction_reports', function (Blueprint $table) {
            $table->string('file_path')->nullable(false)->change();
        });

        Schema::table('transfer_reports', function (Blueprint $table) {
            $table->string('file_path')->nullable(false)->change();
        });
    }
};
