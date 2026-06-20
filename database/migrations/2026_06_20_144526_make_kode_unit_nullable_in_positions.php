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
        Schema::table('positions', function (Blueprint $table) {
            $table->dropForeign(['kode_unit']);
            $table->dropIndex(['kode_unit']);
            $table->string('kode_unit')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('positions', function (Blueprint $table) {
            $table->string('kode_unit')->nullable(false)->change();
            $table->index('kode_unit');
            $table->foreign('kode_unit')->references('kode_unit')->on('units')->onDelete('cascade');
        });
    }
};
