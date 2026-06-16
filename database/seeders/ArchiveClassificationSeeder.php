<?php

namespace Database\Seeders;

use App\Models\ArchiveClassification;
use Illuminate\Database\Seeder;

class ArchiveClassificationSeeder extends Seeder
{
    public function run(): void
    {
        $classifications = [
            ['kode_klasifikasi' => '000', 'nama_klasifikasi' => 'Umum'],
            ['kode_klasifikasi' => '100', 'nama_klasifikasi' => 'Kepegawaian'],
            ['kode_klasifikasi' => '110', 'nama_klasifikasi' => 'Pengadaan Pegawai'],
            ['kode_klasifikasi' => '120', 'nama_klasifikasi' => 'Mutasi Pegawai'],
            ['kode_klasifikasi' => '200', 'nama_klasifikasi' => 'Keuangan'],
            ['kode_klasifikasi' => '210', 'nama_klasifikasi' => 'Anggaran'],
            ['kode_klasifikasi' => '220', 'nama_klasifikasi' => 'Perbendaharaan'],
            ['kode_klasifikasi' => '300', 'nama_klasifikasi' => 'Perencanaan'],
            ['kode_klasifikasi' => '400', 'nama_klasifikasi' => 'Pengawasan'],
            ['kode_klasifikasi' => '500', 'nama_klasifikasi' => 'Hukum'],
            ['kode_klasifikasi' => '600', 'nama_klasifikasi' => 'Kearsipan'],
            ['kode_klasifikasi' => '610', 'nama_klasifikasi' => 'Pengelolaan Arsip Dinamis'],
            ['kode_klasifikasi' => '620', 'nama_klasifikasi' => 'Alih Media Arsip'],
            ['kode_klasifikasi' => '630', 'nama_klasifikasi' => 'Penyusutan Arsip'],
        ];

        foreach ($classifications as $classification) {
            ArchiveClassification::create($classification);
        }
    }
}
