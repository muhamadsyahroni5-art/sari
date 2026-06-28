<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreArchiveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('archives.create');
    }

    public function rules(): array
    {
        return [
            'nomor_arsip' => ['required', 'string', 'max:100', Rule::unique('archives')],
            'kode_klasifikasi' => ['required', 'string', 'exists:archive_classifications,kode_klasifikasi'],
            'judul_arsip' => ['required', 'string', 'max:255'],
            'uraian' => ['nullable', 'string'],
            'tahun' => ['required', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'kode_unit' => ['required', 'string', 'exists:units,kode_unit'],
            'security_level_id' => ['required', 'exists:security_levels,id'],
            'storage_location_id' => ['required', 'exists:storage_locations,id'],
            'retention_schedule_id' => ['nullable', 'exists:retention_schedules,id'],
            'jumlah_berkas' => ['required', 'integer', 'min:1'],
            'satuan' => ['required', 'string', 'max:50'],
            'keterangan' => ['nullable', 'string'],
            'status' => ['nullable', 'string', 'in:draft,active,aktif,inactive,inaktif'],
            'files' => ['required', 'array', 'min:1'],
            'files.*' => ['required', 'file', 'max:102400'],
            'register_as_vital' => ['nullable', 'boolean'],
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

        if (! $this->user()->can('archives.verify')) {
            $this->merge([
                'kode_unit' => $this->user()->kode_unit,
                'status' => 'active',
            ]);
        }
    }
}
