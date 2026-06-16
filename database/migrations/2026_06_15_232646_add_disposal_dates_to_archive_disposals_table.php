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
        Schema::table('archive_disposals', function (Blueprint $table) {
            $table->timestamp('tanggal_destroy')->nullable()->after('lembaga_tujuan');
            $table->timestamp('tanggal_transfer')->nullable()->after('tanggal_destroy');
        });
    }

    public function down(): void
    {
        Schema::table('archive_disposals', function (Blueprint $table) {
            $table->dropColumn(['tanggal_destroy', 'tanggal_transfer']);
        });
    }
};
