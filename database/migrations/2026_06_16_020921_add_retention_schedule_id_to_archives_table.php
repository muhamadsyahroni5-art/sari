<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->foreignId('retention_schedule_id')->nullable()->constrained('retention_schedules')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->dropForeign(['retention_schedule_id']);
            $table->dropColumn('retention_schedule_id');
        });
    }
};
