<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated locations', function () {
    StorageLocation::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.storage-locations.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/storage-locations/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.storage-locations.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/storage-locations/create'));
});

test('location can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.storage-locations.store'), [
        'kode_unit' => 'UK-001',
        'tahun' => 2026,
        'indeks' => 'Surat Keputusan PNS',
        'kode_klasifikasi' => 'BA.00',
        'box' => 'Box A-1',
        'nomor_berkas' => '610/2026/001',
        'ruang' => 'Gedung A Lt. 1',
        'rak' => 'Rak 01',
        'map' => 'Map 01',
        'keterangan' => 'Keterangan test',
    ]);

    $location = StorageLocation::where('nomor_berkas', '610/2026/001')->firstOrFail();

    $response->assertRedirect(route('admin.storage-locations.show', $location));
    $this->assertDatabaseHas('storage_locations', [
        'ruang' => 'Gedung A Lt. 1',
        'rak' => 'Rak 01',
        'indeks' => 'Surat Keputusan PNS',
    ]);
});

test('storage location label preview displayed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create(['nomor_berkas' => '610/2026/001']);

    $response = $this->actingAs($user)->get(route('admin.storage-locations.label', $location));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/storage-locations/label')
        ->has('location')
    );
});

test('storage location label pdf downloaded', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create(['nomor_berkas' => '610/2026/001']);

    $response = $this->actingAs($user)->get(route('admin.storage-locations.label-download', $location));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
    $response->assertHeader('Content-Disposition', 'attachment; filename="label-boks-610-2026-001.pdf"');
});

test('location can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.storage-locations.update', $location), [
        'ruang' => 'Updated Ruang',
        'rak' => 'Updated Rak',
        'box' => 'Updated Box',
        'map' => 'Updated Map',
        'keterangan' => 'Updated Keterangan',
    ]);

    $response->assertRedirect(route('admin.storage-locations.show', $location));
    $this->assertDatabaseHas('storage_locations', [
        'id' => $location->id,
        'ruang' => 'Updated Ruang',
    ]);
});

test('location can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location));

    $response->assertRedirect(route('admin.storage-locations.index'));
    $this->assertDatabaseMissing('storage_locations', ['id' => $location->id]);
});

test('validation errors shown when creating location with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.storage-locations.store'), [
        'ruang' => '',
    ]);

    $response->assertSessionHasErrors(['ruang']);
});

test('guest is redirected when accessing locations', function () {
    $response = $this->get(route('admin.storage-locations.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.storage-locations.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays location details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.storage-locations.show', $location));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/storage-locations/show')
        ->has('location')
        ->has('stats')
        ->has('archives')
    );
});

test('show page returns 404 for non-existent location', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/storage-locations/99999');

    $response->assertNotFound();
});

test('location cannot be deleted if it has archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();
    $classification = ArchiveClassification::factory()->create();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'NA-LOC-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive Location',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
    ]);

    $response = $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('storage_locations', [
        'id' => $location->id,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    StorageLocation::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.storage-locations.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/storage-locations/index')
        ->has('stats')
        ->has('filters')
    );
});

test('index can search by ruang', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    StorageLocation::factory()->create(['ruang' => 'Ruang Spesial']);
    StorageLocation::factory()->count(3)->create();

    $response = $this->actingAs($user)->get(route('admin.storage-locations.index', ['search' => 'Spesial']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/storage-locations/index')
        ->has('locations.data', 1)
    );
});
