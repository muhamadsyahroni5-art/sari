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
            $table->string('nama_peminjam')->nullable()->after('alasan_peminjaman');
            $table->string('nip_peminjam')->nullable()->after('nama_peminjam');
            $table->string('unit_peminjam')->nullable()->after('nip_peminjam');
            $table->string('telepon_peminjam')->nullable()->after('unit_peminjam');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('archive_borrows', function (Blueprint $table) {
            $table->dropColumn(['nama_peminjam', 'nip_peminjam', 'unit_peminjam', 'telepon_peminjam']);
        });
    }
};
