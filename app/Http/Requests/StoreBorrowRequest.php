<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBorrowRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('borrows.request');
    }

    public function rules(): array
    {
        return [
            'archive_id' => ['required', 'exists:archives,id'],
            'alasan_peminjaman' => ['required', 'string'],
            'batas_waktu' => ['required', 'date', 'after:today'],
        ];
    }
}
