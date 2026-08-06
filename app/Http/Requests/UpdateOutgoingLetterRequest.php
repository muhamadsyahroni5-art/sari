<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOutgoingLetterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('outgoing_letters.update');
    }

    public function rules(): array
    {
        return [
            'nomor_agenda' => ['nullable', 'string', 'max:100', 'unique:outgoing_letters,nomor_agenda,'.$this->route('outgoingLetter')->id],
            'nomor_surat' => ['nullable', 'string', 'max:100'],
            'tanggal_surat' => ['required', 'date'],
            'perihal' => ['nullable', 'string', 'max:255'],
            'tujuan' => ['required', 'string', 'max:255'],
            'isi_surat' => ['required', 'string'],
            'keterangan' => ['nullable', 'string'],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'kode_unit_pengirim' => ['nullable', 'string', 'exists:units,kode_unit'],
            'tingkat_keamanan' => ['nullable', 'string', 'in:terbuka,terbatas,rahasia,sangat_rahasia'],
            'sifat' => ['nullable', 'string', 'in:biasa,segera,sangat_segera'],
            'jenis_naskah' => ['nullable', 'string', 'in:surat,keputusan,edaran,perintah,nota_dinas,surat_tugas,surat_kuasa,memorandum,pengumuman,surat_undangan'],
            'tembusan' => ['nullable', 'string'],
            'lampiran' => ['nullable', 'string'],
            'catatan' => ['nullable', 'string'],
        ];
    }
}
