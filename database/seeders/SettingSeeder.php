<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'app_name', 'value' => 'SIADI', 'group' => 'general', 'deskripsi' => 'Nama aplikasi'],
            ['key' => 'app_description', 'value' => 'Sistem Informasi Arsip dan Disposisi', 'group' => 'general', 'deskripsi' => 'Deskripsi aplikasi'],
            ['key' => 'institution_name', 'value' => '', 'group' => 'general', 'deskripsi' => 'Nama instansi'],
            ['key' => 'institution_address', 'value' => '', 'group' => 'general', 'deskripsi' => 'Alamat instansi'],
            ['key' => 'institution_phone', 'value' => '', 'group' => 'general', 'deskripsi' => 'Nomor telepon instansi'],
            ['key' => 'institution_email', 'value' => '', 'group' => 'general', 'deskripsi' => 'Email instansi'],
            ['key' => 'app_logo', 'value' => '', 'group' => 'general', 'deskripsi' => 'Logo web (upload file gambar)'],
            ['key' => 'app_favicon', 'value' => '', 'group' => 'general', 'deskripsi' => 'Favicon / Ikon web (upload file gambar)'],
            ['key' => 'default_pagination', 'value' => '50', 'group' => 'general', 'deskripsi' => 'Jumlah data per halaman'],
            ['key' => 'password_min_length', 'value' => '8', 'group' => 'security', 'deskripsi' => 'Panjang minimal password'],
            ['key' => 'session_timeout_minutes', 'value' => '120', 'group' => 'security', 'deskripsi' => 'Timeout sesi (menit)'],
            ['key' => 'max_login_attempts', 'value' => '5', 'group' => 'security', 'deskripsi' => 'Maksimal percobaan login sebelum terkunci'],
            ['key' => 'default_disk', 'value' => 'local', 'group' => 'storage', 'deskripsi' => 'Default penyimpanan file (local/public/s3)'],
            ['key' => 'max_upload_size_mb', 'value' => '10', 'group' => 'storage', 'deskripsi' => 'Maksimal ukuran file upload (MB)'],
            ['key' => 'allowed_file_types', 'value' => 'pdf,jpg,jpeg,png,doc,docx,xls,xlsx', 'group' => 'storage', 'deskripsi' => 'Tipe file yang diizinkan (pisahkan dengan koma)'],
        ];

        foreach ($settings as $setting) {
            Setting::firstOrCreate(
                ['key' => $setting['key']],
                $setting,
            );
        }
    }
}
