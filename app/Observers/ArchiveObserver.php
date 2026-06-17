<?php

namespace App\Observers;

use App\Models\Archive;

class ArchiveObserver
{
    public function creating(Archive $archive): void
    {
        if ($archive->nomor_urut || $archive->nomor_arsip) {
            return;
        }

        $tahunBerjalan = (int) date('Y');

        $lastUrut = Archive::where('kode_klasifikasi', $archive->kode_klasifikasi)
            ->whereYear('created_at', $tahunBerjalan)
            ->withTrashed()
            ->max('nomor_urut') ?? 0;

        $archive->nomor_urut = $lastUrut + 1;
        $archive->nomor_arsip = sprintf(
            '%s/%s/%03d',
            $archive->kode_klasifikasi,
            $tahunBerjalan,
            $archive->nomor_urut
        );
    }
}
