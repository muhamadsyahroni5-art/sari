<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreIncomingLetterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('incoming_letters.create');
    }

    public function rules(): array
    {
        return [
            'nomor_agenda' => ['nullable', 'string', 'max:100', 'unique:incoming_letters,nomor_agenda'],
            'nomor_surat' => ['required', 'string', 'max:100'],
            'tanggal_surat' => ['required', 'date'],
            'tanggal_diterima' => ['nullable', 'date'],
            'pengirim' => ['required', 'string', 'max:255'],
            'perihal' => ['nullable', 'string', 'max:255'],
            'isi_ringkas' => ['nullable', 'string'],
            'indeks' => ['nullable', 'string', 'max:100'],
            'keterangan' => ['nullable', 'string'],
            'penerima' => ['nullable', 'string', 'max:255'],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'kode_unit_tujuan' => ['nullable', 'string', 'exists:units,kode_unit'],
            'tingkat_keamanan' => ['nullable', 'string', 'in:terbuka,terbatas,rahasia,sangat_rahasia'],
            'sifat' => ['nullable', 'string', 'in:biasa,segera,amat_segera'],
            'nomor_berkas' => ['nullable', 'string', 'max:100'],
            'tembusan' => ['nullable', 'string'],
            'lampiran' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
