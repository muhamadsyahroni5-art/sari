<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AddMasterDataPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        Cache::forget(config('permission.cache.key'));

        $guardName = 'web';
        $now = now();
        $newPermissions = [
            ['name' => 'tags.view', 'group' => 'tags'],
            ['name' => 'tags.create', 'group' => 'tags'],
            ['name' => 'tags.update', 'group' => 'tags'],
            ['name' => 'tags.delete', 'group' => 'tags'],
            ['name' => 'storage_locations.view', 'group' => 'storage_locations'],
            ['name' => 'storage_locations.create', 'group' => 'storage_locations'],
            ['name' => 'storage_locations.update', 'group' => 'storage_locations'],
            ['name' => 'storage_locations.delete', 'group' => 'storage_locations'],
        ];

        $rolePermissions = [];
        foreach ($newPermissions as $perm) {
            $exists = DB::table('permissions')->where('name', $perm['name'])->exists();
            if ($exists) {
                $permissionId = DB::table('permissions')->where('name', $perm['name'])->value('id');
            } else {
                $permissionId = DB::table('permissions')->insertGetId([
                    'name' => $perm['name'],
                    'guard_name' => $guardName,
                    'group' => $perm['group'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
            $rolePermissions[$perm['name']] = $permissionId;
        }

        $roles = DB::table('roles')->pluck('id', 'name');

        $assignments = [
            'super_admin' => ['tags.view', 'tags.create', 'tags.update', 'tags.delete', 'storage_locations.view', 'storage_locations.create', 'storage_locations.update', 'storage_locations.delete'],
            'admin_arsip' => ['tags.view', 'tags.create', 'tags.update', 'tags.delete', 'storage_locations.view', 'storage_locations.create', 'storage_locations.update', 'storage_locations.delete'],
            'pimpinan' => ['tags.view', 'storage_locations.view'],
            'petugas_pengolah' => ['tags.view', 'storage_locations.view'],
        ];

        foreach ($assignments as $roleName => $perms) {
            if (! isset($roles[$roleName])) {
                continue;
            }
            $roleId = $roles[$roleName];
            foreach ($perms as $permName) {
                if (! isset($rolePermissions[$permName])) {
                    continue;
                }
                $exists = DB::table('role_has_permissions')
                    ->where('permission_id', $rolePermissions[$permName])
                    ->where('role_id', $roleId)
                    ->exists();
                if (! $exists) {
                    DB::table('role_has_permissions')->insert([
                        'permission_id' => $rolePermissions[$permName],
                        'role_id' => $roleId,
                    ]);
                }
            }
        }

        Cache::forget(config('permission.cache.key'));
    }
}
