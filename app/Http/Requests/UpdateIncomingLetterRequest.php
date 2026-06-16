<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateIncomingLetterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('incoming_letters.update');
    }

    public function rules(): array
    {
        return [
            'nomor_agenda' => ['required', 'string', 'max:100', 'unique:incoming_letters,nomor_agenda,'.$this->route('incomingLetter')->id],
            'nomor_surat' => ['required', 'string', 'max:100'],
            'tanggal_surat' => ['required', 'date'],
            'tanggal_diterima' => ['required', 'date'],
            'pengirim' => ['required', 'string', 'max:255'],
            'perihal' => ['required', 'string', 'max:255'],
            'isi_ringkas' => ['nullable', 'string'],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'kode_unit_tujuan' => ['required', 'string', 'exists:units,kode_unit'],
            'tingkat_keamanan' => ['required', 'string', 'in:terbuka,terbatas,rahasia,sangat_rahasia'],
            'sifat' => ['required', 'string', 'in:biasa,segera,amat_segera'],
            'nomor_berkas' => ['nullable', 'string', 'max:100'],
            'tembusan' => ['nullable', 'string'],
            'lampiran' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
