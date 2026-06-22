<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->foreignId('parent_id')->nullable()->constrained('archive_classifications')->cascadeOnDelete()->after('id');
            $table->unsignedTinyInteger('level')->nullable()->after('kode_klasifikasi');
        });
    }

    public function down(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropColumn(['parent_id', 'level']);
        });
    }
};
