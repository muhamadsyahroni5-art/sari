<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveBerkas;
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
        'kode_boks' => 'A.01.01',
        'box' => 'Box A-1',
        'ruang' => 'Gedung A Lt. 1',
        'rak' => 'Rak 01',
        'keterangan' => 'Keterangan test',
    ]);

    $location = StorageLocation::where('kode_boks', 'A.01.01')->firstOrFail();

    $response->assertRedirect(route('admin.storage-locations.show', $location));
    $this->assertDatabaseHas('storage_locations', [
        'ruang' => 'Gedung A Lt. 1',
        'rak' => 'Rak 01',
        'kode_boks' => 'A.01.01',
    ]);
});

test('jenis lokasi inaktif tersimpan saat membuat boks', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $this->actingAs($user)->post(route('admin.storage-locations.store'), [
        'kode_boks' => 'INA.01.01',
        'box' => 'Box INA-1',
        'ruang' => 'Ruang Inaktif',
        'rak' => 'Rak 01',
        'jenis_lokasi' => 'inactive',
    ])->assertRedirect();

    $this->assertDatabaseHas('storage_locations', [
        'kode_boks' => 'INA.01.01',
        'jenis_lokasi' => 'inactive',
    ]);
});

test('storage location label preview displayed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create(['kode_boks' => 'BOKS-001']);

    $response = $this->actingAs($user)->get(route('admin.storage-locations.label', $location));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/storage-locations/label')
        ->has('location')
    );
});

test('storage location label pdf downloaded', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create(['kode_boks' => 'BOKS-001']);

    $response = $this->actingAs($user)->get(route('admin.storage-locations.label-download', $location));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
    $response->assertHeader('Content-Disposition', 'attachment; filename="label-boks-BOKS-001.pdf"');
});

test('location can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.storage-locations.update', $location), [
        'kode_boks' => $location->kode_boks,
        'ruang' => 'Updated Ruang',
        'rak' => 'Updated Rak',
        'box' => 'Updated Box',
        'keterangan' => 'Updated Keterangan',
    ]);

    $response->assertRedirect(route('admin.storage-locations.show', $location));
    $this->assertDatabaseHas('storage_locations', [
        'id' => $location->id,
        'ruang' => 'Updated Ruang',
    ]);
});

test('jenis boks tidak dapat diubah jika masih berisi berkas aktif', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    ArchiveBerkas::create([
        'nomor_berkas' => 'B/BA/2026/987',
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Aktif',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ]);

    $this->actingAs($user)->put(route('admin.storage-locations.update', $location), [
        'kode_boks' => $location->kode_boks,
        'ruang' => $location->ruang,
        'rak' => $location->rak,
        'box' => $location->box,
        'jenis_lokasi' => 'inactive',
    ])->assertSessionHasErrors('jenis_lokasi');

    expect($location->fresh()->jenis_lokasi)->toBe('active');
});

test('location can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location));

    $response->assertRedirect(route('admin.storage-locations.index'));
    $this->assertSoftDeleted('storage_locations', ['id' => $location->id]);
});

test('boks yang dihapus membebaskan kode dan kombinasi ruang rak box', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create([
        'kode_boks' => 'A.01.01',
        'ruang' => 'Ruang A',
        'rak' => 'Rak 01',
        'box' => 'Box 01',
    ]);

    $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location))
        ->assertRedirect(route('admin.storage-locations.index'));

    $this->assertSoftDeleted('storage_locations', ['id' => $location->id]);

    $this->actingAs($user)->post(route('admin.storage-locations.store'), [
        'kode_boks' => 'A.01.01',
        'ruang' => 'Ruang A',
        'rak' => 'Rak 01',
        'box' => 'Box 01',
    ])->assertSessionHasNoErrors();

    expect(StorageLocation::where('kode_boks', 'A.01.01')->count())->toBe(1);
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

    $archive = Archive::create([
        'nomor_arsip' => 'NA-LOC-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive Location',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
    ]);

    $archive->delete();

    $response = $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('storage_locations', [
        'id' => $location->id,
        'deleted_at' => null,
    ]);
});

test('location cannot be deleted if it has berkas', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $location = StorageLocation::factory()->create();

    ArchiveBerkas::create([
        'nomor_berkas' => 'B/LOC/2026/'.fake()->unique()->numerify('####'),
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas di Boks',
        'tahun' => (int) date('Y'),
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->delete(route('admin.storage-locations.destroy', $location));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('storage_locations', [
        'id' => $location->id,
        'deleted_at' => null,
    ]);
});

test('perubahan lokasi arsip dicatat di riwayat lokasi', function () {
    $locationA = StorageLocation::factory()->create();
    $locationB = StorageLocation::factory()->create();
    $classification = ArchiveClassification::factory()->create();

    $archive = Archive::create([
        'nomor_arsip' => 'NA-HIST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Arsip Riwayat Lokasi',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => SecurityLevel::first()->id,
        'storage_location_id' => $locationA->id,
    ]);

    $this->assertDatabaseHas('archive_locations', [
        'archive_id' => $archive->id,
        'storage_location_id' => $locationA->id,
    ]);

    $archive->update(['storage_location_id' => $locationB->id]);

    expect($archive->locations()->count())->toBe(2)
        ->and($archive->locations()->latest('id')->first()->storage_location_id)->toBe($locationB->id);
});

test('kode boks must be unique', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    StorageLocation::factory()->create(['kode_boks' => 'A.01.01']);

    $response = $this->actingAs($user)->post(route('admin.storage-locations.store'), [
        'kode_boks' => 'A.01.01',
        'ruang' => 'Ruang Lain',
        'rak' => 'Rak 02',
        'box' => 'Box Lain',
    ]);

    $response->assertSessionHasErrors('kode_boks');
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
