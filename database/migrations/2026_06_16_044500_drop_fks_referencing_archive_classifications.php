<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::disableForeignKeyConstraints();

        $tables = ['archive_classifications' => ['parent_kode'], 'archives' => ['kode_klasifikasi'], 'retention_schedules' => ['kode_klasifikasi'], 'incoming_letters' => ['kode_klasifikasi'], 'outgoing_letters' => ['kode_klasifikasi']];

        foreach ($tables as $table => $columns) {
            try {
                Schema::table($table, function (Blueprint $t) use ($columns) {
                    $t->dropForeign($columns);
                });
            } catch (Throwable) {
                // FK may not exist on this driver
            }
        }

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        // Not safely reversible.
    }
};
