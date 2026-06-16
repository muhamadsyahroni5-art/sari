<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOutgoingLetterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('outgoing_letters.create');
    }

    public function rules(): array
    {
        return [
            'perihal' => ['required', 'string', 'max:255'],
            'tujuan' => ['required', 'string', 'max:255'],
            'isi_surat' => ['required', 'string'],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'kode_unit_pengirim' => ['required', 'string', 'exists:units,kode_unit'],
            'tingkat_keamanan' => ['required', 'string', 'in:terbuka,terbatas,rahasia,sangat_rahasia'],
            'lampiran' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
