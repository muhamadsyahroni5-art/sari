<?php

namespace Database\Seeders;

use App\Models\ArchiveClassification;
use Illuminate\Database\Seeder;

class ArchiveClassificationSeeder extends Seeder
{
    public function run(): void
    {
        ArchiveClassification::whereNotNull('id')->forceDelete();

        $items = [
            // BA - Pembinaan Agama
            ['id' => 523, 'parent_id' => null, 'kode' => 'BA', 'nama' => 'Pembinaan Agama', 'level' => 1],
            ['id' => 524, 'parent_id' => 523, 'kode' => '00', 'nama' => 'Penyuluhan', 'level' => 2],
            ['id' => 525, 'parent_id' => 523, 'kode' => '01', 'nama' => 'Bimbingan', 'level' => 2],
            ['id' => 526, 'parent_id' => 525, 'kode' => '1', 'nama' => 'Lembaga Keagamaan', 'level' => 3],
            ['id' => 527, 'parent_id' => 525, 'kode' => '2', 'nama' => 'Aliran Kerohanian/Keagamaan', 'level' => 3],
            ['id' => 528, 'parent_id' => 523, 'kode' => '02', 'nama' => 'Kerukunan Hidup Beragama', 'level' => 2],
            ['id' => 529, 'parent_id' => 523, 'kode' => '03', 'nama' => 'Ibadah dan Ibadah Sosial', 'level' => 2],
            ['id' => 530, 'parent_id' => 523, 'kode' => '04', 'nama' => 'Pengembangan Keagamaan', 'level' => 2],
            ['id' => 531, 'parent_id' => 523, 'kode' => '05', 'nama' => 'Rohaniawan', 'level' => 2],

            // HJ - Haji
            ['id' => 532, 'parent_id' => null, 'kode' => 'HJ', 'nama' => 'Haji', 'level' => 1],
            ['id' => 533, 'parent_id' => 532, 'kode' => '00', 'nama' => 'Calon Haji', 'level' => 2],
            ['id' => 534, 'parent_id' => 532, 'kode' => '01', 'nama' => 'Bimbingan', 'level' => 2],
            ['id' => 535, 'parent_id' => 532, 'kode' => '02', 'nama' => 'Petugas Haji', 'level' => 2],
            ['id' => 536, 'parent_id' => 532, 'kode' => '03', 'nama' => 'Ongkos Naik Haji', 'level' => 2],
            ['id' => 537, 'parent_id' => 532, 'kode' => '04', 'nama' => 'Jemaah Haji', 'level' => 2],
            ['id' => 538, 'parent_id' => 532, 'kode' => '05', 'nama' => 'Angkutan', 'level' => 2],
            ['id' => 539, 'parent_id' => 532, 'kode' => '06', 'nama' => 'Pengasramaan', 'level' => 2],
            ['id' => 540, 'parent_id' => 532, 'kode' => '07', 'nama' => 'Pembekalan', 'level' => 2],
            ['id' => 541, 'parent_id' => 532, 'kode' => '08', 'nama' => 'Dispensasi / Rekomendasi Khusus', 'level' => 2],
            ['id' => 542, 'parent_id' => 532, 'kode' => '09', 'nama' => 'Umroh', 'level' => 2],

            // HK - Hukum
            ['id' => 543, 'parent_id' => null, 'kode' => 'HK', 'nama' => 'Hukum', 'level' => 1],
            ['id' => 544, 'parent_id' => 543, 'kode' => '00', 'nama' => 'Peraturan Perundangan-Undangan', 'level' => 2],
            ['id' => 545, 'parent_id' => 544, 'kode' => '1', 'nama' => 'UU/PERPU', 'level' => 3],
            ['id' => 546, 'parent_id' => 544, 'kode' => '2', 'nama' => 'Peraturan Pemerintah', 'level' => 3],
            ['id' => 547, 'parent_id' => 544, 'kode' => '3', 'nama' => 'Keputusan/Inpres', 'level' => 3],
            ['id' => 548, 'parent_id' => 544, 'kode' => '4', 'nama' => 'Peraturan Menteri', 'level' => 3],
            ['id' => 549, 'parent_id' => 544, 'kode' => '5', 'nama' => 'Keputusan Menteri', 'level' => 3],
            ['id' => 550, 'parent_id' => 544, 'kode' => '6', 'nama' => 'SKB Menteri', 'level' => 3],
            ['id' => 551, 'parent_id' => 544, 'kode' => '7', 'nama' => 'Edaran Menteri', 'level' => 3],
            ['id' => 552, 'parent_id' => 544, 'kode' => '8', 'nama' => 'Peraturan Kanwil', 'level' => 3],
            ['id' => 553, 'parent_id' => 544, 'kode' => '9', 'nama' => 'Peraturan Pemda', 'level' => 3],
            ['id' => 554, 'parent_id' => 543, 'kode' => '01', 'nama' => 'Pidana', 'level' => 2],
            ['id' => 555, 'parent_id' => 554, 'kode' => '1', 'nama' => 'Pencurian', 'level' => 3],
            ['id' => 556, 'parent_id' => 554, 'kode' => '2', 'nama' => 'Korupsi', 'level' => 3],
            ['id' => 557, 'parent_id' => 543, 'kode' => '02', 'nama' => 'Perdata', 'level' => 2],
            ['id' => 558, 'parent_id' => 557, 'kode' => '3', 'nama' => 'Perikatan', 'level' => 3],
            ['id' => 559, 'parent_id' => 543, 'kode' => '03', 'nama' => 'Hukum Agama', 'level' => 2],
            ['id' => 560, 'parent_id' => 559, 'kode' => '1', 'nama' => 'Fatwa', 'level' => 3],
            ['id' => 561, 'parent_id' => 559, 'kode' => '2', 'nama' => 'Rukyat/Hisab', 'level' => 3],
            ['id' => 562, 'parent_id' => 559, 'kode' => '3', 'nama' => 'Hari Besar Agama', 'level' => 3],
            ['id' => 563, 'parent_id' => 543, 'kode' => '04', 'nama' => 'Bantuan Hukum', 'level' => 2],
            ['id' => 564, 'parent_id' => 563, 'kode' => '1', 'nama' => 'Kasus Hukum Pidana', 'level' => 3],
            ['id' => 565, 'parent_id' => 563, 'kode' => '2', 'nama' => 'Kasus Hukum Perdata', 'level' => 3],
            ['id' => 566, 'parent_id' => 563, 'kode' => '3', 'nama' => 'Kasus Hukum Tata Usaha Negara (TUN)', 'level' => 3],
            ['id' => 567, 'parent_id' => 563, 'kode' => '4', 'nama' => 'Penelaah Hukum', 'level' => 3],

            // HM - Kehumasan
            ['id' => 568, 'parent_id' => null, 'kode' => 'HM', 'nama' => 'Kehumasan', 'level' => 1],
            ['id' => 569, 'parent_id' => 568, 'kode' => '00', 'nama' => 'Penerangan', 'level' => 2],
            ['id' => 570, 'parent_id' => 568, 'kode' => '01', 'nama' => 'Hubungan', 'level' => 2],
            ['id' => 571, 'parent_id' => 568, 'kode' => '02', 'nama' => 'Dokumentasi dan Kepustakaan', 'level' => 2],
            ['id' => 572, 'parent_id' => 571, 'kode' => '1', 'nama' => 'Dokumentasi', 'level' => 3],
            ['id' => 573, 'parent_id' => 571, 'kode' => '2', 'nama' => 'Kepustakaan', 'level' => 3],
            ['id' => 574, 'parent_id' => 568, 'kode' => '03', 'nama' => 'Keprotokolan', 'level' => 2],

            // KP - Kepegawaian
            ['id' => 575, 'parent_id' => null, 'kode' => 'KP', 'nama' => 'Kepegawaian', 'level' => 1],
            ['id' => 576, 'parent_id' => 575, 'kode' => '00', 'nama' => 'Pengadaan', 'level' => 2],
            ['id' => 577, 'parent_id' => 576, 'kode' => '1', 'nama' => 'Formasi', 'level' => 3],
            ['id' => 578, 'parent_id' => 576, 'kode' => '2', 'nama' => 'Penerimaan', 'level' => 3],
            ['id' => 579, 'parent_id' => 576, 'kode' => '3', 'nama' => 'Pengangkatan', 'level' => 3],
            ['id' => 580, 'parent_id' => 575, 'kode' => '01', 'nama' => 'Tata Usaha Kepegawaian', 'level' => 2],
            ['id' => 581, 'parent_id' => 580, 'kode' => '1', 'nama' => 'Izin/Dispensasi', 'level' => 3],
            ['id' => 582, 'parent_id' => 580, 'kode' => '2', 'nama' => 'Keterangan', 'level' => 3],
            ['id' => 583, 'parent_id' => 575, 'kode' => '02', 'nama' => 'Pendidikan dan Pelatihan', 'level' => 2],
            ['id' => 584, 'parent_id' => 583, 'kode' => '1', 'nama' => 'Diklat Prajabatan', 'level' => 3],
            ['id' => 585, 'parent_id' => 583, 'kode' => '2', 'nama' => 'Diklat Dalam Jabatan', 'level' => 3],
            ['id' => 586, 'parent_id' => 583, 'kode' => '3', 'nama' => 'Latihan Kursus', 'level' => 3],
            ['id' => 587, 'parent_id' => 575, 'kode' => '03', 'nama' => 'KORPRI', 'level' => 2],
            ['id' => 588, 'parent_id' => 575, 'kode' => '04', 'nama' => 'Penilaian dan Hukuman', 'level' => 2],
            ['id' => 589, 'parent_id' => 588, 'kode' => '1', 'nama' => 'Penilaian', 'level' => 3],
            ['id' => 590, 'parent_id' => 588, 'kode' => '2', 'nama' => 'Hukuman', 'level' => 3],
            ['id' => 591, 'parent_id' => 575, 'kode' => '05', 'nama' => 'Screening', 'level' => 2],
            ['id' => 592, 'parent_id' => 575, 'kode' => '06', 'nama' => 'Pembinaan Mental', 'level' => 2],
            ['id' => 593, 'parent_id' => 575, 'kode' => '07', 'nama' => 'Mutasi', 'level' => 2],
            ['id' => 594, 'parent_id' => 593, 'kode' => '1', 'nama' => 'Kepangkatan', 'level' => 3],
            ['id' => 595, 'parent_id' => 593, 'kode' => '2', 'nama' => 'Kenaikan Berkala', 'level' => 3],
            ['id' => 596, 'parent_id' => 593, 'kode' => '3', 'nama' => 'Penyesuaian Masa Kerja', 'level' => 3],
            ['id' => 597, 'parent_id' => 593, 'kode' => '4', 'nama' => 'Tunjangan Keluarga', 'level' => 3],
            ['id' => 598, 'parent_id' => 593, 'kode' => '5', 'nama' => 'Alih Tugas', 'level' => 3],
            ['id' => 599, 'parent_id' => 593, 'kode' => '6', 'nama' => 'Jabatan Struktural/Fungsional', 'level' => 3],
            ['id' => 600, 'parent_id' => 575, 'kode' => '08', 'nama' => 'Kesejahteraan', 'level' => 2],
            ['id' => 601, 'parent_id' => 600, 'kode' => '1', 'nama' => 'Kesehatan', 'level' => 3],
            ['id' => 602, 'parent_id' => 600, 'kode' => '2', 'nama' => 'Cuti', 'level' => 3],
            ['id' => 603, 'parent_id' => 600, 'kode' => '3', 'nama' => 'Rekreasi', 'level' => 3],
            ['id' => 604, 'parent_id' => 600, 'kode' => '4', 'nama' => 'Bantuan Sosial', 'level' => 3],
            ['id' => 605, 'parent_id' => 600, 'kode' => '5', 'nama' => 'Koperasi', 'level' => 3],
            ['id' => 606, 'parent_id' => 600, 'kode' => '6', 'nama' => 'Perumahan', 'level' => 3],
            ['id' => 607, 'parent_id' => 600, 'kode' => '7', 'nama' => 'Antar Jemput', 'level' => 3],
            ['id' => 608, 'parent_id' => 600, 'kode' => '8', 'nama' => 'Penghargaan', 'level' => 3],
            ['id' => 609, 'parent_id' => 575, 'kode' => '09', 'nama' => 'Pemutusan Hubungan Kerja', 'level' => 2],

            // KS - Kesekretariatan
            ['id' => 610, 'parent_id' => null, 'kode' => 'KS', 'nama' => 'Kesekretariatan', 'level' => 1],
            ['id' => 611, 'parent_id' => 610, 'kode' => '00', 'nama' => 'Kerumahtanggaan', 'level' => 2],
            ['id' => 612, 'parent_id' => 610, 'kode' => '01', 'nama' => 'Perlengkapan', 'level' => 2],
            ['id' => 613, 'parent_id' => 612, 'kode' => '1', 'nama' => 'Gedung/Kantor/Asrama/Sekolah', 'level' => 3],
            ['id' => 614, 'parent_id' => 612, 'kode' => '2', 'nama' => 'ATK/Formulir/Faktur', 'level' => 3],
            ['id' => 615, 'parent_id' => 612, 'kode' => '3', 'nama' => 'Mesin Kantor/Elektronik', 'level' => 3],
            ['id' => 616, 'parent_id' => 612, 'kode' => '4', 'nama' => 'Perabot Kantor', 'level' => 3],
            ['id' => 617, 'parent_id' => 612, 'kode' => '5', 'nama' => 'Kendaraan', 'level' => 3],
            ['id' => 618, 'parent_id' => 612, 'kode' => '6', 'nama' => 'Inventaris', 'level' => 3],
            ['id' => 619, 'parent_id' => 612, 'kode' => '7', 'nama' => 'Penawaran Umum', 'level' => 3],
            ['id' => 620, 'parent_id' => 610, 'kode' => '02', 'nama' => 'Ketatausahaan', 'level' => 2],

            // KU - Keuangan
            ['id' => 621, 'parent_id' => null, 'kode' => 'KU', 'nama' => 'Keuangan', 'level' => 1],
            ['id' => 622, 'parent_id' => 621, 'kode' => '00', 'nama' => 'Rencana dan Penyusunan Anggaran', 'level' => 2],
            ['id' => 623, 'parent_id' => 622, 'kode' => '1', 'nama' => 'Rencana Anggaran', 'level' => 3],
            ['id' => 624, 'parent_id' => 622, 'kode' => '2', 'nama' => 'Penyusunan Anggaran', 'level' => 3],
            ['id' => 625, 'parent_id' => 622, 'kode' => '3', 'nama' => 'Non Budgetter', 'level' => 3],
            ['id' => 626, 'parent_id' => 621, 'kode' => '01', 'nama' => 'Belanja (SPP/Surat Permintaan Pembayaran)', 'level' => 2],
            ['id' => 627, 'parent_id' => 626, 'kode' => '1', 'nama' => 'SPP Beban Tetap dan Sementara Rutin', 'level' => 3],
            ['id' => 628, 'parent_id' => 626, 'kode' => '2', 'nama' => 'SPP Beban Tetap dan Sementara Pembangunan', 'level' => 3],
            ['id' => 629, 'parent_id' => 621, 'kode' => '02', 'nama' => 'SPJ', 'level' => 2],
            ['id' => 630, 'parent_id' => 629, 'kode' => '1', 'nama' => 'SPJ APBN', 'level' => 3],
            ['id' => 631, 'parent_id' => 629, 'kode' => '2', 'nama' => 'SPJ Non Budgeetter', 'level' => 3],
            ['id' => 632, 'parent_id' => 621, 'kode' => '03', 'nama' => 'Pendapatan Negara', 'level' => 2],
            ['id' => 633, 'parent_id' => 632, 'kode' => '1', 'nama' => 'Pajak', 'level' => 3],
            ['id' => 634, 'parent_id' => 632, 'kode' => '2', 'nama' => 'Bukan Pajak', 'level' => 3],
            ['id' => 635, 'parent_id' => 621, 'kode' => '04', 'nama' => 'Perbankan', 'level' => 2],
            ['id' => 636, 'parent_id' => 635, 'kode' => '1', 'nama' => 'Valuta Asing/Transfer', 'level' => 3],
            ['id' => 637, 'parent_id' => 635, 'kode' => '2', 'nama' => 'Surat-Surat Yang Berkenddan dengan Saldo Rekenging Koran Yang Ada Pada Bank', 'level' => 3],
            ['id' => 638, 'parent_id' => 621, 'kode' => '05', 'nama' => 'Sumbangan/Bantuan', 'level' => 2],

            // OT - Organisasi dan Tata Laksana
            ['id' => 639, 'parent_id' => null, 'kode' => 'OT', 'nama' => 'Organisasi dan Tata Laksana', 'level' => 1],
            ['id' => 640, 'parent_id' => 639, 'kode' => '00', 'nama' => 'Organisasi', 'level' => 2],
            ['id' => 641, 'parent_id' => 639, 'kode' => '01', 'nama' => 'Tata Laksana', 'level' => 2],
            ['id' => 642, 'parent_id' => 641, 'kode' => '1', 'nama' => 'Perencanaan', 'level' => 3],
            ['id' => 643, 'parent_id' => 641, 'kode' => '2', 'nama' => 'Laporan', 'level' => 3],
            ['id' => 644, 'parent_id' => 641, 'kode' => '3', 'nama' => 'Penyusunan Prosedur Kerja', 'level' => 3],
            ['id' => 645, 'parent_id' => 641, 'kode' => '4', 'nama' => 'Pelayanan Masyarakat', 'level' => 3],

            // PP - Pendidikan dan Pengajaran
            ['id' => 646, 'parent_id' => null, 'kode' => 'PP', 'nama' => 'Pendidikan dan Pengajaran', 'level' => 1],
            ['id' => 647, 'parent_id' => 646, 'kode' => '00', 'nama' => 'Kurikulum, Tenaga Edukatif dan Sarana', 'level' => 2],
            ['id' => 648, 'parent_id' => 647, 'kode' => '1', 'nama' => 'TK/SD', 'level' => 3],
            ['id' => 649, 'parent_id' => 647, 'kode' => '2', 'nama' => 'SLTP', 'level' => 3],
            ['id' => 650, 'parent_id' => 647, 'kode' => '3', 'nama' => 'SLTA', 'level' => 3],
            ['id' => 651, 'parent_id' => 647, 'kode' => '4', 'nama' => 'RA/Ibtidaiyah', 'level' => 3],
            ['id' => 652, 'parent_id' => 647, 'kode' => '5', 'nama' => 'Tsanawiyah', 'level' => 3],
            ['id' => 653, 'parent_id' => 647, 'kode' => '6', 'nama' => 'Madrasah Aliyah', 'level' => 3],
            ['id' => 654, 'parent_id' => 647, 'kode' => '7', 'nama' => 'Pondok Pesantren', 'level' => 3],
            ['id' => 655, 'parent_id' => 647, 'kode' => '8', 'nama' => 'Madrasah Diniyah', 'level' => 3],
            ['id' => 656, 'parent_id' => 647, 'kode' => '9', 'nama' => 'Perguruan Tinggi Agama', 'level' => 3],
            ['id' => 657, 'parent_id' => 647, 'kode' => '10', 'nama' => 'Perguruan Tinggi Umum', 'level' => 3],
            ['id' => 658, 'parent_id' => 647, 'kode' => '11', 'nama' => 'Pengembangan Pendidikan', 'level' => 3],
            ['id' => 659, 'parent_id' => 646, 'kode' => '01', 'nama' => 'Evaluasi Dan Ijazah', 'level' => 2],
            ['id' => 660, 'parent_id' => 659, 'kode' => '1', 'nama' => 'Pendidikan Agama', 'level' => 3],
            ['id' => 661, 'parent_id' => 659, 'kode' => '2', 'nama' => 'Pendidikan Umum', 'level' => 3],
            ['id' => 662, 'parent_id' => 646, 'kode' => '02', 'nama' => 'Kepenilikan, Kepengawasan Dan Pembinaan', 'level' => 2],
            ['id' => 663, 'parent_id' => 662, 'kode' => '1', 'nama' => 'Kepenilikan', 'level' => 3],
            ['id' => 664, 'parent_id' => 662, 'kode' => '2', 'nama' => 'Kepengawasan', 'level' => 3],
            ['id' => 665, 'parent_id' => 662, 'kode' => '3', 'nama' => 'Pembinaan', 'level' => 3],
            ['id' => 666, 'parent_id' => 646, 'kode' => '03', 'nama' => 'Kelembagaan', 'level' => 2],
            ['id' => 667, 'parent_id' => 666, 'kode' => '1', 'nama' => 'Oranisasi', 'level' => 3],
            ['id' => 668, 'parent_id' => 666, 'kode' => '2', 'nama' => 'Pengembangan', 'level' => 3],
            ['id' => 669, 'parent_id' => 646, 'kode' => '04', 'nama' => 'Beasiswa', 'level' => 2],
            ['id' => 670, 'parent_id' => 646, 'kode' => '05', 'nama' => 'Sumbangan', 'level' => 2],
            ['id' => 671, 'parent_id' => 646, 'kode' => '06', 'nama' => 'Pengabdian', 'level' => 2],
            ['id' => 672, 'parent_id' => 646, 'kode' => '07', 'nama' => 'Perizinan', 'level' => 2],

            // PS - Pengawasan
            ['id' => 673, 'parent_id' => null, 'kode' => 'PS', 'nama' => 'Pengawasan', 'level' => 1],
            ['id' => 674, 'parent_id' => 673, 'kode' => '00', 'nama' => 'Administrasi Umum', 'level' => 2],
            ['id' => 675, 'parent_id' => 673, 'kode' => '01', 'nama' => 'Tugas Umum', 'level' => 2],
            ['id' => 676, 'parent_id' => 673, 'kode' => '02', 'nama' => 'Proyek Pembangunan', 'level' => 2],
            ['id' => 677, 'parent_id' => 676, 'kode' => '1', 'nama' => 'Fisik', 'level' => 3],
            ['id' => 678, 'parent_id' => 676, 'kode' => '2', 'nama' => 'Non Fisik', 'level' => 3],
            ['id' => 679, 'parent_id' => 673, 'kode' => '03', 'nama' => 'Pengawasan Eksternal', 'level' => 2],
            ['id' => 680, 'parent_id' => 679, 'kode' => '1', 'nama' => 'BPK RI', 'level' => 3],
            ['id' => 681, 'parent_id' => 679, 'kode' => '2', 'nama' => 'BPKP', 'level' => 3],
            ['id' => 682, 'parent_id' => 679, 'kode' => '3', 'nama' => 'Pengaduan Masyarakat (TP 500)', 'level' => 3],
            ['id' => 683, 'parent_id' => 679, 'kode' => '4', 'nama' => 'Pengaduan Masyarakat (non TP 500)', 'level' => 3],

            // PW - Perkawinan
            ['id' => 684, 'parent_id' => null, 'kode' => 'PW', 'nama' => 'Perkawinan', 'level' => 1],
            ['id' => 685, 'parent_id' => 684, 'kode' => '00', 'nama' => 'Penyuluhan', 'level' => 2],
            ['id' => 686, 'parent_id' => 684, 'kode' => '01', 'nama' => 'Perkawinan', 'level' => 2],
            ['id' => 687, 'parent_id' => 684, 'kode' => '02', 'nama' => 'Campuran', 'level' => 2],
        ];

        $idMap = [];
        foreach ($items as $item) {
            $idMap[$item['id']] = $item;
        }

        $getKodeKlasifikasi = function (array $item) use (&$idMap, &$getKodeKlasifikasi): string {
            if ($item['level'] === 1) {
                return $item['kode'];
            }
            $parent = $idMap[$item['parent_id']] ?? null;
            if (! $parent) {
                return $item['kode'];
            }

            return $getKodeKlasifikasi($parent).'.'.$item['kode'];
        };

        foreach ($items as $item) {
            ArchiveClassification::create([
                'id' => $item['id'],
                'parent_id' => $item['parent_id'],
                'kode_klasifikasi' => $getKodeKlasifikasi($item),
                'nama_klasifikasi' => $item['nama'],
                'level' => $item['level'],
                'is_active' => true,
            ]);
        }
    }
}
