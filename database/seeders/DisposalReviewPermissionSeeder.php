<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

class DisposalReviewPermissionSeeder extends Seeder
{
    public function run(): void
    {
        Cache::forget(config('permission.cache.key'));

        $permName = 'disposals.review';
        $guardName = 'web';

        $existing = DB::table('permissions')->where('name', $permName)->where('guard_name', $guardName)->first();

        if (! $existing) {
            DB::table('permissions')->insert([
                'name' => $permName,
                'guard_name' => $guardName,
                'group' => 'disposals',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $perm = DB::table('permissions')->where('name', $permName)->where('guard_name', $guardName)->first();

        if ($perm) {
            $superAdmin = DB::table('roles')->where('name', 'super_admin')->first();
            if ($superAdmin) {
                $exists = DB::table('role_has_permissions')
                    ->where('permission_id', $perm->id)
                    ->where('role_id', $superAdmin->id)
                    ->exists();
                if (! $exists) {
                    DB::table('role_has_permissions')->insert([
                        'permission_id' => $perm->id,
                        'role_id' => $superAdmin->id,
                    ]);
                }
            }

            $pimpinan = DB::table('roles')->where('name', 'pimpinan')->first();
            if ($pimpinan) {
                $exists = DB::table('role_has_permissions')
                    ->where('permission_id', $perm->id)
                    ->where('role_id', $pimpinan->id)
                    ->exists();
                if (! $exists) {
                    DB::table('role_has_permissions')->insert([
                        'permission_id' => $perm->id,
                        'role_id' => $pimpinan->id,
                    ]);
                }

                $approvePerm = DB::table('permissions')->where('name', 'disposals.approve')->where('guard_name', $guardName)->first();
                if ($approvePerm) {
                    DB::table('role_has_permissions')
                        ->where('permission_id', $approvePerm->id)
                        ->where('role_id', $pimpinan->id)
                        ->delete();
                }
            }
        }

        Cache::forget(config('permission.cache.key'));
    }
}
