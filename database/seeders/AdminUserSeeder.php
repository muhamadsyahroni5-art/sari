<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['name' => 'Super Administrator', 'email' => 'superadmin@siadi.test', 'kode_unit' => 'UK-001', 'role' => 'super_admin'],
            ['name' => 'Admin Arsip', 'email' => 'admin@siadi.test', 'kode_unit' => 'UK-006', 'role' => 'admin_arsip'],
            ['name' => 'Pimpinan', 'email' => 'pimpinan@siadi.test', 'kode_unit' => 'UK-001', 'role' => 'pimpinan'],
            ['name' => 'Kepala Seksi', 'email' => 'kasek@siadi.test', 'kode_unit' => 'UK-008', 'role' => 'kepala_seksi'],
            ['name' => 'Kepala Sub Bagian', 'email' => 'kasubbag@siadi.test', 'kode_unit' => 'UK-008', 'role' => 'kepala_sub_bagian'],
            ['name' => 'Petugas Pengolah', 'email' => 'petugas@siadi.test', 'kode_unit' => 'UK-008', 'role' => 'petugas_pengolah'],
        ];

        foreach ($users as $userData) {
            $user = User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => Hash::make('password'),
                    'kode_unit' => $userData['kode_unit'],
                    'is_active' => true,
                ],
            );
            $user->assignRole($userData['role']);
        }
    }
}
