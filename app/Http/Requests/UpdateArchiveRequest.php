<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateArchiveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('archives.update');
    }

    public function rules(): array
    {
        $archive = $this->route('archive');

        return [
            'nomor_arsip' => ['required', 'string', 'max:100', 'unique:archives,nomor_arsip,'.($archive ? $archive->id : null)],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'judul_arsip' => ['required', 'string', 'max:255'],
            'uraian' => ['nullable', 'string'],
            'tahun' => ['required', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'security_level_id' => ['required', 'exists:security_levels,id'],
            'status' => ['required', 'string', 'in:draft,active,inactive,vital,permanent,destroyed'],
            'storage_location_id' => ['nullable', 'exists:storage_locations,id'],
            'retention_schedule_id' => ['nullable', 'exists:retention_schedules,id'],
            'jumlah_berkas' => ['nullable', 'integer', 'min:0'],
            'satuan' => ['nullable', 'string', 'max:50'],
            'keterangan' => ['nullable', 'string'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('status') && in_array($this->status, ['aktif', 'active'])) {
            $this->merge(['status' => 'active']);
        }
        if ($this->has('status') && in_array($this->status, ['inaktif', 'inactive'])) {
            $this->merge(['status' => 'inactive']);
        }
    }
}
