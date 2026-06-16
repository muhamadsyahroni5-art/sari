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
            'jumlah_lembar' => ['nullable', 'integer', 'min:0'],
            'kondisi_fisik' => ['required', 'string', 'in:baik,rapuh,rusak'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
