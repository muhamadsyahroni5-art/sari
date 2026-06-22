<?php

namespace Database\Seeders;

use App\Models\RetentionSchedule;
use Illuminate\Database\Seeder;

class RetentionScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $schedules = [
            ['kode_klasifikasi' => '110', 'jenis_arsip' => 'Pengadaan Pegawai', 'retensi_aktif_tahun' => 5, 'retensi_inaktif_tahun' => 10, 'nasib_akhir' => 'permanen'],
            ['kode_klasifikasi' => '120', 'jenis_arsip' => 'Mutasi Pegawai', 'retensi_aktif_tahun' => 3, 'retensi_inaktif_tahun' => 5, 'nasib_akhir' => 'permanen'],
            ['kode_klasifikasi' => '210', 'jenis_arsip' => 'Dokumen Anggaran', 'retensi_aktif_tahun' => 2, 'retensi_inaktif_tahun' => 5, 'nasib_akhir' => 'musnah'],
            ['kode_klasifikasi' => '220', 'jenis_arsip' => 'Perbendaharaan', 'retensi_aktif_tahun' => 5, 'retensi_inaktif_tahun' => 10, 'nasib_akhir' => 'permanen'],
            ['kode_klasifikasi' => '610', 'jenis_arsip' => 'Arsip Dinamis', 'retensi_aktif_tahun' => 2, 'retensi_inaktif_tahun' => 5, 'nasib_akhir' => 'dinilai_kembali'],
            ['kode_klasifikasi' => '620', 'jenis_arsip' => 'Alih Media', 'retensi_aktif_tahun' => 1, 'retensi_inaktif_tahun' => 3, 'nasib_akhir' => 'musnah'],
        ];

        foreach ($schedules as $schedule) {
            RetentionSchedule::firstOrCreate(
                ['kode_klasifikasi' => $schedule['kode_klasifikasi']],
                $schedule,
            );
        }
    }
}
