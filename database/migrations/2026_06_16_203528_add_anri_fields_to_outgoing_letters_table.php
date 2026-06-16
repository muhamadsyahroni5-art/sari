<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->string('sifat', 50)->default('biasa')->after('tingkat_keamanan');
            $table->string('jenis_naskah', 50)->default('surat')->after('sifat');
            $table->text('tembusan')->nullable()->after('jenis_naskah');
        });
    }

    public function down(): void
    {
        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->dropColumn(['sifat', 'jenis_naskah', 'tembusan']);
        });
    }
};
