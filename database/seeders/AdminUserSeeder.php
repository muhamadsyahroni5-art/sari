<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::create([
            'name' => 'Super Administrator',
            'email' => 'superadmin@siadi.test',
            'password' => Hash::make('password'),
            'kode_unit' => 'UK-001',
            'is_active' => true,
        ]);
        $superAdmin->assignRole('super_admin');

        $adminArsip = User::create([
            'name' => 'Admin Arsip',
            'email' => 'admin@siadi.test',
            'password' => Hash::make('password'),
            'kode_unit' => 'UK-006',
            'is_active' => true,
        ]);
        $adminArsip->assignRole('admin_arsip');

        $pimpinan = User::create([
            'name' => 'Pimpinan',
            'email' => 'pimpinan@siadi.test',
            'password' => Hash::make('password'),
            'kode_unit' => 'UK-001',
            'is_active' => true,
        ]);
        $pimpinan->assignRole('pimpinan');

        $petugas = User::create([
            'name' => 'Petugas Pengolah',
            'email' => 'petugas@siadi.test',
            'password' => Hash::make('password'),
            'kode_unit' => 'UK-008',
            'is_active' => true,
        ]);
        $petugas->assignRole('petugas_pengolah');
    }
}
