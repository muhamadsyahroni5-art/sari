<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDispositionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('dispositions.create');
    }

    public function rules(): array
    {
        return [
            'nomor_disposisi' => ['nullable', 'string', 'max:100', 'unique:dispositions,nomor_disposisi'],
            'incoming_letter_id' => ['nullable', 'exists:incoming_letters,id'],
            'kode_unit_tujuan' => ['required', 'array', 'min:1'],
            'kode_unit_tujuan.*' => ['required', 'string', 'exists:units,kode_unit'],
            'catatan_instruksi' => ['required', 'string'],
            'jenis_instruksi' => ['required', 'string', 'in:disposisi,koordinasi,saran,informasi'],
            'tujuan_lainnya' => ['nullable', 'string', 'max:500'],
            'lampiran' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:10240'],
            'deadline_tindak_lanjut' => ['nullable', 'date'],
        ];
    }
}
