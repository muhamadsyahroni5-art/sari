<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->string('sifat', 50)->default('biasa')->after('tingkat_keamanan');
            $table->string('nomor_berkas', 100)->nullable()->after('sifat');
            $table->text('tembusan')->nullable()->after('nomor_berkas');
        });
    }

    public function down(): void
    {
        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->dropColumn(['sifat', 'nomor_berkas', 'tembusan']);
        });
    }
};
