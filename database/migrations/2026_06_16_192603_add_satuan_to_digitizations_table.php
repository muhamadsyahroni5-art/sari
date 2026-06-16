<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('digitizations', function (Blueprint $table) {
            $table->string('satuan', 50)->default('berkas')->after('jumlah_lembar');
        });
    }

    public function down(): void
    {
        Schema::table('digitizations', function (Blueprint $table) {
            $table->dropColumn('satuan');
        });
    }
};
