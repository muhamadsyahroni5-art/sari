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

test('guest is redirected when accessing archives', function () {
    $response = $this->get(route('admin.archives.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.archives.create'));
    $response->assertRedirect(route('login'));
});
