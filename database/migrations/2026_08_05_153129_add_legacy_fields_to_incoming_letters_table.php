<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        try {
            DB::statement('ALTER TABLE `incoming_letters` DROP FOREIGN KEY `incoming_letters_kode_unit_tujuan_foreign`');
        } catch (Throwable) {
            // FK may not exist on this driver
        }

        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->string('kode_unit_tujuan')->nullable()->change();
            $table->string('perihal')->nullable()->change();
            $table->date('tanggal_diterima')->nullable()->change();
            $table->string('indeks')->nullable();
            $table->text('keterangan')->nullable();
            $table->string('penerima')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->dropColumn(['indeks', 'keterangan', 'penerima']);

            try {
                $table->string('kode_unit_tujuan')->nullable(false)->change();
                $table->string('perihal')->nullable(false)->change();
                $table->date('tanggal_diterima')->nullable(false)->change();
            } catch (Throwable) {
                // non-nullable restore may fail when null values exist
            }
        });
    }
};
