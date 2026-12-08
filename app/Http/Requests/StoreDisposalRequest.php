<?php

namespace App\Http\Requests;

use App\Enums\ArchiveStatus;
use App\Enums\DisposalStatus;
use App\Enums\RetentionFinalAction;
use App\Models\Archive;
use Illuminate\Foundation\Http\FormRequest;

class StoreDisposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('disposals.create');
    }

    public function rules(): array
    {
        return [
            'nomor_usul' => ['required', 'string', 'max:100', 'unique:archive_disposals,nomor_usul'],
            'archive_id' => ['required', 'exists:archives,id'],
            'jenis' => ['required', 'string', 'in:musnah,serah'],
            'alasan' => ['required', 'string', 'max:2000'],
            'referensi_jra' => ['nullable', 'string', 'max:500'],
            'lembaga_tujuan' => ['required_if:jenis,serah', 'nullable', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $archive = Archive::with('retentionSchedule')->find($this->archive_id);
            if (! $archive) {
                return;
            }

            if ($archive->vitalRegister()->exists()) {
                $validator->errors()->add('archive_id', 'Arsip vital tidak dapat diusulkan penyusutan.');
            }

            $jenis = $this->jenis;
            if ($jenis === 'musnah' && $archive->guardedArchive()->exists()) {
                $validator->errors()->add('jenis', 'Arsip terjaga tidak dapat dimusnahkan. Gunakan alur penyerahan arsip terjaga.');
            }

            if ($archive->isCurrentlyBorrowed()) {
                $validator->errors()->add('archive_id', 'Arsip sedang dipinjam dan belum dapat diusulkan penyusutan.');
            }

            if ($archive->status !== ArchiveStatus::Inactive) {
                $validator->errors()->add('archive_id', 'Arsip harus berstatus Inaktif sebelum dapat diusulkan penyusutan.');
            }

            if ($archive->disposals()
                ->whereNotIn('status', [
                    DisposalStatus::Destroyed->value,
                    DisposalStatus::Transferred->value,
                    DisposalStatus::Rejected->value,
                ])
                ->exists()) {
                $validator->errors()->add('archive_id', 'Arsip sudah memiliki usulan penyusutan yang sedang berjalan.');
            }

            $jra = $archive->retentionSchedule;
            if (! $jra) {
                $validator->errors()->add('archive_id', 'Arsip belum memiliki JRA (Jadwal Retensi Arsip).');

                return;
            }

            $eligibleYear = $archive->tahun + $jra->retensi_aktif_tahun + $jra->retensi_inaktif_tahun;
            if ($eligibleYear > now()->year) {
                $validator->errors()->add('archive_id', 'Masa retensi arsip belum terlampaui (retensi aktif '.$jra->retensi_aktif_tahun.' th + inaktif '.$jra->retensi_inaktif_tahun.' th = '.$eligibleYear.', saat ini '.now()->year.').');
            }

            if ($jra->nasib_akhir === RetentionFinalAction::DinilaiKembali) {
                // Penilaian kembali menentukan nasib akhir, jadi referensi keputusan panitia wajib dicatat.
                if (blank($this->referensi_jra)) {
                    $validator->errors()->add('referensi_jra', 'JRA menetapkan Dinilai Kembali. Isi referensi berita acara penilaian kembali.');
                }
            } elseif ($jenis === 'musnah' && $jra->nasib_akhir !== RetentionFinalAction::Musnah) {
                $validator->errors()->add('jenis', 'Berdasarkan JRA, arsip ini tidak dapat dimusnahkan (nasib akhir: '.$jra->nasib_akhir->value.').');
            } elseif ($jenis === 'serah' && $jra->nasib_akhir !== RetentionFinalAction::Permanen) {
                $validator->errors()->add('jenis', 'Berdasarkan JRA, arsip ini tidak dapat diserahkan (nasib akhir: '.$jra->nasib_akhir->value.'). Hanya arsip dengan status permanen yang dapat diserahkan.');
            }
        });
    }
}
