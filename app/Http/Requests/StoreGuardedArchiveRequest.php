<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreGuardedArchiveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('guarded_archives.create');
    }

    public function rules(): array
    {
        return [
            'archive_id' => ['required', 'exists:archives,id', 'unique:guarded_archives,archive_id'],
            'kategori' => ['required', 'string', 'in:kependudukan,kewilayahan,kepulauan,perbatasan,perjanjian_internasional,kontrak_karya,masalah_pemerintahan_strategis'],
            'dasar_penetapan' => ['nullable', 'string'],
            'unit_pengolah' => ['required', 'string', 'max:100'],
            'keterangan' => ['nullable', 'string'],
            'tgl_identifikasi' => ['nullable', 'date'],
        ];
    }
}
