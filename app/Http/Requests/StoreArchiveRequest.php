<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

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
            'berkas_id' => ['nullable', 'integer', 'exists:archive_berkas,id'],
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
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'kategori_arsip' => ['nullable', 'string', 'in:biasa,vital,terjaga'],
            'media_simpan' => ['nullable', 'required_if:kategori_arsip,vital', 'string', 'max:100'],
            'metode_pelindungan' => ['nullable', 'array', 'required_if:kategori_arsip,vital', 'min:1'],
            'metode_pelindungan.*' => ['string', 'in:duplication,dispersal,digitization,insurance,special_storage'],
            'lokasi_simpan_khusus' => ['nullable', 'string', 'max:255'],
            'status_hukum' => ['nullable', 'string', 'max:100'],
            'jangka_simpan' => ['nullable', 'string', 'max:100'],
            'kategori_terjaga' => ['nullable', 'required_if:kategori_arsip,terjaga', 'string', 'in:kependudukan,kewilayahan,kepulauan,perbatasan,perjanjian_internasional,kontrak_karya,masalah_pemerintahan_strategis'],
            'dasar_penetapan' => ['nullable', 'string'],
            'files' => [
                'nullable',
                'array',
                Rule::requiredIf(fn () => in_array($this->input('kategori_arsip'), ['vital', 'terjaga'], true)),
            ],
            'files.*' => ['nullable', 'file', 'max:102400'],
            'register_as_vital' => ['nullable', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $kategori = $this->input('kategori_arsip', 'biasa');

                if ($kategori === 'vital' && ! $this->user()->can('vital_archives.create')) {
                    $validator->errors()->add('kategori_arsip', 'Anda tidak memiliki hak akses untuk mendaftarkan arsip vital.');
                }

                if ($kategori === 'terjaga' && ! $this->user()->can('guarded_archives.create')) {
                    $validator->errors()->add('kategori_arsip', 'Anda tidak memiliki hak akses untuk mendaftarkan arsip terjaga.');
                }
            },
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
        if ($this->boolean('register_as_vital') && ! $this->filled('kategori_arsip')) {
            $this->merge(['kategori_arsip' => 'vital']);
        }
    }
}
