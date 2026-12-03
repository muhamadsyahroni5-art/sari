<?php

namespace App\Services;

use App\Enums\ArchiveStatus;
use App\Enums\GuardedArchiveStatus;
use App\Models\Archive;
use App\Models\GuardedArchive;
use App\Models\VitalArchiveRegister;
use Illuminate\Support\Facades\DB;

class ArchiveCategoryService
{
    public function __construct(
        private readonly NotificationService $notification,
    ) {}

    /**
     * Daftarkan arsip sebagai Arsip Vital dari formulir registrasi utama (satu pintu).
     *
     * @param  array<string, mixed>  $data
     */
    public function registerVital(Archive $archive, array $data): VitalArchiveRegister
    {
        $nomorUrut = (int) VitalArchiveRegister::where('unit_pengolah', $archive->kode_unit)->max('nomor_urut') + 1;
        $lastNumber = (int) VitalArchiveRegister::whereYear('created_at', now()->year)
            ->lockForUpdate()
            ->max(DB::raw('CAST(SUBSTRING(nomor_register, -5) AS UNSIGNED)'));

        $register = VitalArchiveRegister::create([
            'archive_id' => $archive->id,
            'nomor_register' => 'VR-'.now()->format('Y').'-'.str_pad($lastNumber + 1, 5, '0', STR_PAD_LEFT),
            'nomor_urut' => $nomorUrut,
            'jenis_item_series' => $archive->judul_arsip,
            'media_simpan' => $data['media_simpan'] ?? '-',
            'volume' => $archive->jumlah_berkas.' '.$archive->satuan,
            'kurun_waktu_awal' => $archive->tahun,
            'kurun_waktu_akhir' => $archive->tahun,
            'jangka_simpan' => $data['jangka_simpan'] ?? null,
            'unit_pengolah' => $archive->kode_unit,
            'status_hukum' => $data['status_hukum'] ?? null,
            'metode_pelindungan' => $data['metode_pelindungan'] ?? ['duplication'],
            'lokasi_fisik_register' => $data['lokasi_simpan_khusus'] ?? null,
            'created_by' => auth()->id(),
        ]);

        $archive->update([
            'status' => ArchiveStatus::Vital,
            'kriteria_vital' => ['tidak_tergantikan', 'nilai_guna_kesaksian'],
            'tgl_penetapan_vital' => now()->toDateString(),
        ]);

        $this->notification->vitalArchiveRegistered($register);

        return $register;
    }

    /**
     * Daftarkan arsip sebagai Arsip Terjaga dari formulir registrasi utama (satu pintu).
     *
     * @param  array<string, mixed>  $data
     */
    public function registerGuarded(Archive $archive, array $data): GuardedArchive
    {
        return GuardedArchive::create([
            'archive_id' => $archive->id,
            'kategori' => $data['kategori_terjaga'],
            'nomor_register' => 'GA-'.date('Y').'-'.str_pad((string) ((int) GuardedArchive::max('id') + 1), 5, '0', STR_PAD_LEFT),
            'status' => GuardedArchiveStatus::Identified->value,
            'dasar_penetapan' => $data['dasar_penetapan'] ?? null,
            'unit_pengolah' => $archive->kode_unit,
            'tgl_identifikasi' => now()->toDateString(),
            'created_by' => auth()->id(),
        ]);
    }
}
