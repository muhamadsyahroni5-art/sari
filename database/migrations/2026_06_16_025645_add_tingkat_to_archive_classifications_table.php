<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->tinyInteger('tingkat')->default(0)->after('parent_kode');
        });
    }

    public function down(): void
    {
        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->dropColumn('tingkat');
        });
    }
};
