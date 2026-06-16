<?php

namespace App\Http\Requests;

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
            'alasan' => ['required', 'string'],
            'referensi_jra' => ['nullable', 'string'],
            'lembaga_tujuan' => ['required_if:jenis,serah', 'nullable', 'string', 'max:255'],
        ];
    }
}
