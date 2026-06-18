<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class Kma609PermissionSeeder extends Seeder
{
    public function run(): void
    {
        Cache::forget(config('permission.cache.key'));

        $now = now();
        $guardName = 'web';

        $newPermissions = [
            'vital_archives.view', 'vital_archives.create', 'vital_archives.update', 'vital_archives.delete',
            'vital_archives.verify', 'vital_archives.evaluate', 'vital_archives.protection', 'vital_archives.recovery',
            'vital_archives.export',
            'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update', 'guarded_archives.delete',
            'guarded_archives.filed', 'guarded_archives.report', 'guarded_archives.submit',
            'guarded_archives.export',
        ];

        $existing = DB::table('permissions')->whereIn('name', $newPermissions)->pluck('name')->toArray();

        $permissionIds = [];
        foreach ($newPermissions as $name) {
            if (! in_array($name, $existing)) {
                DB::table('permissions')->insert([
                    'name' => $name,
                    'guard_name' => $guardName,
                    'group' => explode('.', $name)[0],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
                $permissionIds[$name] = DB::getPdo()->lastInsertId();
            } else {
                $permissionIds[$name] = DB::table('permissions')->where('name', $name)->value('id');
            }
        }

        $rolePermissions = [
            'super_admin' => $newPermissions,
            'admin_arsip' => [
                'vital_archives.view', 'vital_archives.create', 'vital_archives.update',
                'vital_archives.verify', 'vital_archives.evaluate', 'vital_archives.protection', 'vital_archives.recovery',
                'vital_archives.export',
                'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update',
                'guarded_archives.filed', 'guarded_archives.report', 'guarded_archives.submit',
                'guarded_archives.export',
            ],
            'pimpinan' => [
                'vital_archives.view', 'vital_archives.verify', 'vital_archives.evaluate',
                'guarded_archives.view', 'guarded_archives.submit',
            ],
            'petugas_pengolah' => [
                'vital_archives.view', 'vital_archives.create', 'vital_archives.update', 'vital_archives.protection', 'vital_archives.recovery',
                'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update', 'guarded_archives.filed', 'guarded_archives.report',
            ],
        ];

        foreach ($rolePermissions as $roleName => $perms) {
            $role = DB::table('roles')->where('name', $roleName)->first();
            if (! $role) {
                continue;
            }

            $existingRolePerms = DB::table('role_has_permissions')
                ->where('role_id', $role->id)
                ->pluck('permission_id')
                ->toArray();

            foreach ($perms as $permName) {
                if (isset($permissionIds[$permName]) && ! in_array($permissionIds[$permName], $existingRolePerms)) {
                    DB::table('role_has_permissions')->insert([
                        'permission_id' => $permissionIds[$permName],
                        'role_id' => $role->id,
                    ]);
                }
            }
        }

        Cache::forget(config('permission.cache.key'));
    }
}
