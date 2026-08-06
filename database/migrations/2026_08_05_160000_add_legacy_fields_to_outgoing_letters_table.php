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
            DB::statement('ALTER TABLE `outgoing_letters` DROP FOREIGN KEY `outgoing_letters_kode_unit_pengirim_foreign`');
        } catch (Throwable) {
            // FK may not exist on this driver
        }

        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->string('kode_unit_pengirim')->nullable()->change();
            $table->string('perihal')->nullable()->change();
            $table->string('nomor_agenda')->nullable();
            $table->text('keterangan')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->dropColumn(['nomor_agenda', 'keterangan']);

            try {
                $table->string('kode_unit_pengirim')->nullable(false)->change();
                $table->string('perihal')->nullable(false)->change();
            } catch (Throwable) {
                // non-nullable restore may fail when null values exist
            }
        });
    }
};
