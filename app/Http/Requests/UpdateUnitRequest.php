<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUnitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('units.update');
    }

    public function rules(): array
    {
        return [
            'nama_unit' => ['required', 'string', 'max:255'],
            'parent_kode' => ['nullable', 'string', 'max:20', 'exists:units,kode_unit'],
            'status' => ['required', 'string', 'in:aktif,nonaktif'],
            'alamat' => ['nullable', 'string'],
            'telepon' => ['nullable', 'string', 'max:50'],
        ];
    }
}
