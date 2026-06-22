<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            ['kode_unit' => 'UK-001', 'nama_unit' => 'Sub Bagian Tata Usaha', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-002', 'nama_unit' => 'Kepegawaian', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-003', 'nama_unit' => 'Keuangan', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-004', 'nama_unit' => 'Perencana', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-005', 'nama_unit' => 'BMN', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-006', 'nama_unit' => 'Umum', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-007', 'nama_unit' => 'Seksi Bimbingan Masyarakat Islam', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-008', 'nama_unit' => 'Seksi Pendidikan Madrasah', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-009', 'nama_unit' => 'Seksi Pendidikan Agama Islam', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-010', 'nama_unit' => 'Seksi Penyelenggara Haji dan Umroh', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-011', 'nama_unit' => 'Seksi Pondok Pesantren dan Pendidikan Diniyah', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-012', 'nama_unit' => 'Penyelenggaraan Zakat', 'parent_kode' => null, 'status' => 'aktif'],
        ];

        Unit::upsert($units, ['kode_unit'], ['nama_unit', 'parent_kode', 'status']);
    }
}
