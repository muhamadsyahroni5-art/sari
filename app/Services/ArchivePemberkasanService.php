<?php

namespace App\Services;

use App\Models\ArchiveBerkas;
use App\Models\ArchiveClassification;

class ArchivePemberkasanService
{
    /**
     * Buat berkas baru dari data arsip yang didaftarkan langsung.
     *
     * @param  array<string, mixed>  $data
     */
    public function createFromArchiveData(array $data, ?int $createdBy = null): ArchiveBerkas
    {
        $tahun = (int) $data['tahun'];
        $kodeKlasifikasi = $data['kode_klasifikasi'];
        $storageLocationId = $data['storage_location_id'] ?? null;
        $status = $this->normalizeStatus($data['status'] ?? null);

        // Berkas non-draft wajib punya boks; surat yang belum ditempatkan tetap draft.
        if ($status !== 'draft' && ! $storageLocationId) {
            $status = 'draft';
        }

        return ArchiveBerkas::create(array_merge(
            ArchiveBerkas::generateNomor($kodeKlasifikasi, $tahun),
            [
                'kode_klasifikasi' => $kodeKlasifikasi,
                'nama_berkas' => $data['nama_berkas'] ?? $data['judul_arsip'] ?? $this->defaultBerkasName($kodeKlasifikasi, $tahun),
                'tahun' => $tahun,
                'kode_unit' => $data['kode_unit'],
                'security_level_id' => $data['security_level_id'],
                'storage_location_id' => $storageLocationId,
                'retention_schedule_id' => $data['retention_schedule_id'] ?? null,
                'kategori_arsip' => $data['kategori_arsip'] ?? 'biasa',
                'status' => $status,
                'keterangan' => $data['keterangan'] ?? null,
                'created_by' => $createdBy,
            ]
        ));
    }

    /**
     * Cari berkas dengan identitas pemberkasan yang sama, atau buat baru.
     * Surat dengan klasifikasi, unit, tahun, kategori, keamanan, dan JRA yang
     * sama akan masuk ke berkas yang sama.
     *
     * @param  array<string, mixed>  $data
     */
    public function findOrCreateFromLetterData(array $data, ?int $createdBy = null): ArchiveBerkas
    {
        $kategori = $data['kategori_arsip'] ?? 'biasa';
        $tahun = (int) $data['tahun'];

        $existing = ArchiveBerkas::query()
            ->where('kode_klasifikasi', $data['kode_klasifikasi'])
            ->where('kode_unit', $data['kode_unit'])
            ->where('tahun', $tahun)
            ->where('kategori_arsip', $kategori)
            ->where('security_level_id', $data['security_level_id'])
            ->when(
                ($data['retention_schedule_id'] ?? null) !== null,
                fn ($query) => $query->where('retention_schedule_id', $data['retention_schedule_id']),
                fn ($query) => $query->whereNull('retention_schedule_id'),
            )
            ->first();

        if ($existing) {
            return $existing;
        }

        return $this->createFromArchiveData(array_merge($data, [
            'nama_berkas' => $data['nama_berkas'] ?? $this->defaultBerkasName($data['kode_klasifikasi'], $tahun),
            'kategori_arsip' => $kategori,
            'tahun' => $tahun,
        ]), $createdBy);
    }

    private function defaultBerkasName(string $kodeKlasifikasi, int $tahun): string
    {
        $namaKlasifikasi = ArchiveClassification::where('kode_klasifikasi', $kodeKlasifikasi)
            ->value('nama_klasifikasi');

        return $namaKlasifikasi
            ? 'Berkas '.$namaKlasifikasi.' '.$tahun
            : 'Berkas '.$kodeKlasifikasi.' '.$tahun;
    }

    private function normalizeStatus(?string $status): string
    {
        return in_array($status, ['active', 'inactive'], true) ? $status : 'active';
    }
}
