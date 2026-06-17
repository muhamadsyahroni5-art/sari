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
        Schema::table('archive_borrows', function (Blueprint $table) {
            $table->string('bukti_peminjaman')->nullable()->after('telepon_peminjam');
        });
    }

    public function down(): void
    {
        Schema::table('archive_borrows', function (Blueprint $table) {
            $table->dropColumn('bukti_peminjaman');
        });
    }
};
