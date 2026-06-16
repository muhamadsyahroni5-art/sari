<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('kode_unit')->nullable()->after('password');
            $table->foreignId('position_id')->nullable()->after('kode_unit');
            $table->foreign('kode_unit')->references('kode_unit')->on('units')->nullOnDelete();
            $table->foreign('position_id')->references('id')->on('positions')->nullOnDelete();
            $table->index('kode_unit');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['kode_unit']);
            $table->dropForeign(['position_id']);
            $table->dropIndex(['kode_unit']);
            $table->dropColumn(['kode_unit', 'position_id']);
        });
    }
};
