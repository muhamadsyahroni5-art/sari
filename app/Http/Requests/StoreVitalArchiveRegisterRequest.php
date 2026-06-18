<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVitalArchiveRegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('vital_archives.create');
    }

    public function rules(): array
    {
        return [
            'archive_id' => ['required', 'exists:archives,id', 'unique:vital_archive_registers,archive_id'],
            'nomor_urut' => ['required', 'integer', 'min:1'],
            'jenis_item_series' => ['required', 'string', 'max:255'],
            'media_simpan' => ['required', 'string', 'max:100'],
            'volume' => ['required', 'string', 'max:100'],
            'kurun_waktu_awal' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kurun_waktu_akhir' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'jangka_simpan' => ['nullable', 'string', 'max:100'],
            'unit_pengolah' => ['required', 'string', 'max:100'],
            'status_hukum' => ['nullable', 'string', 'max:100'],
            'sarana_simpan' => ['nullable', 'string', 'max:255'],
            'metode_pelindungan' => ['required', 'array', 'min:1'],
            'metode_pelindungan.*' => ['string', 'in:duplication,dispersal,digitization,insurance,special_storage'],
            'catatan' => ['nullable', 'string'],
            'lokasi_fisik_register' => ['nullable', 'string'],
        ];
    }
}
