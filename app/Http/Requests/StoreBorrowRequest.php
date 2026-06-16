<?php

namespace App\Http\Requests;

use App\Models\ArchiveBorrow;
use Illuminate\Foundation\Http\FormRequest;

class StoreBorrowRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('request', ArchiveBorrow::class);
    }

    public function rules(): array
    {
        return [
            'archive_id' => ['required', 'exists:archives,id'],
            'alasan_peminjaman' => ['required', 'string', 'max:1000'],
            'tanggal_pinjam' => ['nullable', 'date'],
            'batas_waktu' => ['required', 'date', 'after:today'],
            'catatan_persetujuan' => ['nullable', 'string', 'max:1000'],
            'nama_peminjam' => ['required', 'string', 'max:255'],
            'nip_peminjam' => ['nullable', 'string', 'max:50'],
            'unit_peminjam' => ['required', 'string', 'max:255'],
            'telepon_peminjam' => ['nullable', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'archive_id.required' => 'Arsip harus dipilih',
            'archive_id.exists' => 'Arsip tidak ditemukan',
            'alasan_peminjaman.required' => 'Alasan peminjaman harus diisi',
            'alasan_peminjaman.max' => 'Alasan peminjaman maksimal 1000 karakter',
            'batas_waktu.required' => 'Batas waktu harus diisi',
            'batas_waktu.after' => 'Batas waktu harus setelah hari ini',
            'nama_peminjam.required' => 'Nama peminjam harus diisi',
            'unit_peminjam.required' => 'Unit/instansi peminjam harus diisi',
        ];
    }
}
