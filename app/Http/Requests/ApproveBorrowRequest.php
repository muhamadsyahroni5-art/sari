<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ApproveBorrowRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('approve', $this->route('archiveBorrow'));
    }

    public function rules(): array
    {
        return [
            'catatan_persetujuan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'catatan_persetujuan.max' => 'Catatan maksimal 1000 karakter',
        ];
    }
}
