<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBorrowRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('archiveBorrow'));
    }

    public function rules(): array
    {
        return [
            'alasan_peminjaman' => ['sometimes', 'string', 'max:1000'],
            'tanggal_pinjam' => ['nullable', 'date'],
            'batas_waktu' => ['sometimes', 'date', 'after:tanggal_pinjam'],
            'nama_peminjam' => ['sometimes', 'string', 'max:255'],
            'nip_peminjam' => ['nullable', 'string', 'max:50'],
            'unit_peminjam' => ['sometimes', 'string', 'max:255'],
            'telepon_peminjam' => ['nullable', 'string', 'max:50'],
            'bukti_peminjaman' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'alasan_peminjaman.max' => 'Alasan peminjaman maksimal 1000 karakter',
            'batas_waktu.after' => 'Batas waktu harus setelah hari ini',
            'nama_peminjam.max' => 'Nama peminjam maksimal 255 karakter',
            'unit_peminjam.max' => 'Unit/instansi peminjam maksimal 255 karakter',
        ];
    }
}
