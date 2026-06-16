<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDigitizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('digitizations.create');
    }

    public function rules(): array
    {
        return [
            'nomor_register' => ['required', 'string', 'max:100', 'unique:digitizations,nomor_register'],
            'archive_id' => ['nullable', 'exists:archives,id'],
            'lokasi_fisik_gedung' => ['nullable', 'string', 'max:100'],
            'lokasi_fisik_ruang' => ['nullable', 'string', 'max:100'],
            'lokasi_fisik_rak' => ['nullable', 'string', 'max:100'],
            'lokasi_fisik_boks' => ['nullable', 'string', 'max:100'],
            'jumlah_berkas' => ['nullable', 'integer', 'min:0'],
            'satuan' => ['nullable', 'string', 'max:50', 'in:berkas,dokumen,foto,buku,map,gulungan,bendel,eksemplar,lembar'],
            'kondisi_fisik' => ['required', 'string', 'in:baik,rapuh,rusak'],
            'jenis_alih_media' => ['nullable', 'string', 'in:scan,foto,microfilm,elektronik'],
            'media_asal' => ['nullable', 'string', 'max:100'],
            'media_hasil' => ['nullable', 'string', 'max:100'],
            'resolusi' => ['nullable', 'string', 'max:50'],
            'dasar_hukum' => ['nullable', 'string'],
            'tgl_mulai' => ['nullable', 'date'],
            'tgl_selesai' => ['nullable', 'date', 'after_or_equal:tgl_mulai'],
            'ketua_tim' => ['nullable', 'string', 'max:100'],
            'anggota_tim' => ['nullable', 'array'],
            'anggota_tim.*' => ['string', 'max:100'],
            'jumlah_media' => ['nullable', 'integer', 'min:0'],
            'lokasi_hasil' => ['nullable', 'string', 'max:100'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
