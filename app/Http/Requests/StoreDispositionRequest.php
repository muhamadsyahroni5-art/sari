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
            'nomor_disposisi' => ['required', 'string', 'max:100', 'unique:dispositions,nomor_disposisi'],
            'incoming_letter_id' => ['nullable', 'exists:incoming_letters,id'],
            'kepada_kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'catatan_instruksi' => ['required', 'string'],
            'deadline_tindak_lanjut' => ['nullable', 'date'],
        ];
    }
}
