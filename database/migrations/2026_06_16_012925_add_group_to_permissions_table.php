<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('permissions', function (Blueprint $table) {
            $table->string('group')->nullable()->after('name');
        });

        DB::table('permissions')->orderBy('id')->each(function ($perm) {
            $group = explode('.', $perm->name)[0] ?? 'general';
            DB::table('permissions')->where('id', $perm->id)->update(['group' => $group]);
        });

        Schema::table('permissions', function (Blueprint $table) {
            $table->string('group')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('permissions', function (Blueprint $table) {
            $table->dropColumn('group');
        });
    }
};
