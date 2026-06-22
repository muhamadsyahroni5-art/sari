<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SecurityLevelSeeder::class,
            UnitSeeder::class,
            ArchiveClassificationSeeder::class,
            RetentionScheduleSeeder::class,
            RolePermissionSeeder::class,
            AdminUserSeeder::class,
            ArchiveSeeder::class,
            AddMasterDataPermissionsSeeder::class,
            SettingSeeder::class,
            PositionSeeder::class,
        ]);
    }
}
