<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVitalArchiveRegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('vital_archives.update');
    }

    public function rules(): array
    {
        return [
            'nomor_urut' => ['sometimes', 'integer', 'min:1'],
            'jenis_item_series' => ['sometimes', 'string', 'max:255'],
            'media_simpan' => ['sometimes', 'string', 'max:100'],
            'volume' => ['sometimes', 'string', 'max:100'],
            'kurun_waktu_awal' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kurun_waktu_akhir' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'jangka_simpan' => ['nullable', 'string', 'max:100'],
            'unit_pengolah' => ['sometimes', 'string', 'max:100'],
            'status_hukum' => ['nullable', 'string', 'max:100'],
            'sarana_simpan' => ['nullable', 'string', 'max:255'],
            'metode_pelindungan' => ['sometimes', 'array', 'min:1'],
            'metode_pelindungan.*' => ['string', 'in:duplication,dispersal,digitization,insurance,special_storage'],
            'catatan' => ['nullable', 'string'],
            'lokasi_fisik_register' => ['nullable', 'string'],
        ];
    }
}
