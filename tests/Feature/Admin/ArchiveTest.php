<?php

use App\Models\Archive;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index shows archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/index')
    );
});

test('create form accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.archives.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/create')
    );
});

test('archive can be stored', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Test Siadi',
        'uraian' => 'Uraian arsip untuk testing',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'files' => [UploadedFile::fake()->create('dokumen.pdf', 100)],
    ]);

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'nomor_arsip' => 'BA/2026/001',
        'kode_klasifikasi' => 'BA',
        'tahun' => 2026,
        'judul_arsip' => 'Arsip Test Siadi',
    ]);
});

test('archive can be shown', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-002',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Untuk Ditampilkan',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.show', $archive));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/show')
    );
});

test('archive can be verified', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-003',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Untuk Diverifikasi',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->from(route('admin.archives.index'))
        ->post(route('admin.archives.verify', $archive));

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $user->id,
    ]);
});

test('kepala seksi can verify archive in own unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-KASEK-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Unit Kepala Seksi',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $securityLevel->id,
        'created_by' => $kepalaSeksi->id,
    ]);

    $response = $this->actingAs($kepalaSeksi)->from(route('admin.archives.index'))
        ->post(route('admin.archives.verify', $archive));

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $kepalaSeksi->id,
    ]);
});

test('kepala seksi cannot verify archive from another unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-KASEK-002',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Unit Lain',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $kepalaSeksi->id,
    ]);

    $this->actingAs($kepalaSeksi)
        ->post(route('admin.archives.verify', $archive))
        ->assertForbidden();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'draft',
        'verified_by' => null,
    ]);
});

test('petugas pengolah cannot verify archive', function () {
    $petugas = User::where('email', 'petugas@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-PETUGAS-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Petugas',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $securityLevel->id,
        'created_by' => $petugas->id,
    ]);

    $this->actingAs($petugas)
        ->post(route('admin.archives.verify', $archive))
        ->assertForbidden();
});

test('kepala seksi can approve archive in own unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'verification',
        'verified_by' => $kepalaSeksi->id,
        'verified_at' => now(),
    ]);

    $this->actingAs($kepalaSeksi)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('kepala sub bagian can verify and approve archive in own unit', function () {
    $kepalaSubBagian = User::where('email', 'kasubbag@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'draft',
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.verify', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $kepalaSubBagian->id,
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('kepala sub bagian cannot approve archive from another unit', function () {
    $kepalaSubBagian = User::where('email', 'kasubbag@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-001',
        'status' => 'verification',
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.approve', $archive))
        ->assertForbidden();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
    ]);
});

test('pimpinan can approve archive from any unit', function () {
    $pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'verification',
    ]);

    $this->actingAs($pimpinan)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('guest is redirected when accessing archives', function () {
    $response = $this->get(route('admin.archives.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.archives.create'));
    $response->assertRedirect(route('login'));
});

test('daftar arsip aktif can be printed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'BA/2026/PRINT-AKTIF',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Aktif Cetak',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'active',
        'jumlah_berkas' => 2,
        'satuan' => 'berkas',
        'keterangan' => 'Keterangan cetak',
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.cetak-daftar', 'aktif'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('daftar arsip inaktif can be printed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'BA/2026/PRINT-INAKTIF',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Inaktif Cetak',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'inactive',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.cetak-daftar', 'inaktif'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});
