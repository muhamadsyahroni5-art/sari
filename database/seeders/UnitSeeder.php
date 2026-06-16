<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            ['kode_unit' => 'UK-001', 'nama_unit' => 'Sekretariat Utama', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-002', 'nama_unit' => 'Biro Perencanaan', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-003', 'nama_unit' => 'Biro Keuangan', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-004', 'nama_unit' => 'Biro Hukum', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-005', 'nama_unit' => 'Biro Umum', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-006', 'nama_unit' => 'Deputi Bidang Pembinaan Kearsipan', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-007', 'nama_unit' => 'Deputi Bidang Informasi Kearsipan', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-008', 'nama_unit' => 'Pusat Data dan Informasi', 'parent_kode' => 'UK-007', 'status' => 'aktif'],
        ];

        foreach ($units as $unit) {
            Unit::create($unit);
        }
    }
}
