<?php

namespace App\Http\Requests;

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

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
            'tanggal_pinjam' => ['required', 'date'],
            'batas_waktu' => ['required', 'date', 'after:tanggal_pinjam'],
            'catatan_persetujuan' => ['nullable', 'string', 'max:1000'],
            'nama_peminjam' => ['required', 'string', 'max:255'],
            'nip_peminjam' => ['nullable', 'string', 'max:50'],
            'unit_peminjam' => ['required', 'string', 'max:255'],
            'telepon_peminjam' => ['nullable', 'string', 'max:50'],
            'bukti_peminjaman' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:5120'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $archive = Archive::find($this->input('archive_id'));
                if ($archive && $archive->status !== ArchiveStatus::Active) {
                    $validator->errors()->add(
                        'archive_id',
                        'Arsip dengan status "'.$archive->status->value.'" tidak dapat dipinjam. Hanya arsip dengan status active yang bisa dipinjam.'
                    );
                }
            },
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
            'batas_waktu.after' => 'Batas waktu harus setelah tanggal pinjam',
            'nama_peminjam.required' => 'Nama peminjam harus diisi',
            'unit_peminjam.required' => 'Unit/instansi peminjam harus diisi',
            'bukti_peminjaman.file' => 'Bukti peminjaman harus berupa file',
            'bukti_peminjaman.mimes' => 'Bukti peminjaman harus berupa file PDF, JPG, PNG, atau DOC',
            'bukti_peminjaman.max' => 'Bukti peminjaman maksimal 5MB',
        ];
    }
}
