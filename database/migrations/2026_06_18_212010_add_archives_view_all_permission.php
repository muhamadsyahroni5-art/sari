<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Cache::forget(config('permission.cache.key'));

        DB::table('permissions')->insertOrIgnore([
            'name' => 'archives.view_all',
            'guard_name' => 'web',
            'group' => 'archives',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $permissionId = DB::table('permissions')->where('name', 'archives.view_all')->value('id');

        $roleNames = ['super_admin', 'admin_arsip', 'pimpinan'];

        $roleIds = DB::table('roles')->whereIn('name', $roleNames)->pluck('id');

        foreach ($roleIds as $roleId) {
            DB::table('role_has_permissions')->insertOrIgnore([
                'permission_id' => $permissionId,
                'role_id' => $roleId,
            ]);
        }
    }

    public function down(): void
    {
        Cache::forget(config('permission.cache.key'));

        $permission = DB::table('permissions')->where('name', 'archives.view_all')->first();

        if ($permission) {
            DB::table('role_has_permissions')->where('permission_id', $permission->id)->delete();
            DB::table('permissions')->where('id', $permission->id)->delete();
        }
    }
};
