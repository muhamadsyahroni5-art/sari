<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['incoming_letters', 'outgoing_letters'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->foreignId('archive_id')->nullable()->after('status')->constrained('archives')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        foreach (['incoming_letters', 'outgoing_letters'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropConstrainedForeignId('archive_id');
            });
        }
    }
};
