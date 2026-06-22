<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\SecurityLevel;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated classifications', function () {
    ArchiveClassification::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.classifications.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/classifications/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.classifications.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/classifications/create'));
});

test('classification can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.classifications.store'), [
        'kode_klasifikasi' => '999',
        'nama_klasifikasi' => 'Klasifikasi Testing',
        'uraian' => 'Testing klasifikasi',
    ]);

    $response->assertRedirect(route('admin.classifications.index'));
    $this->assertDatabaseHas('archive_classifications', [
        'kode_klasifikasi' => '999',
        'nama_klasifikasi' => 'Klasifikasi Testing',
        'level' => 1,
        'parent_id' => null,
    ]);
});

test('sub-classification can be created under a parent', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $parent = ArchiveClassification::factory()->create(['kode_klasifikasi' => 'PARENT', 'level' => 1, 'parent_id' => null]);

    $response = $this->actingAs($user)->post(route('admin.classifications.store'), [
        'parent_id' => $parent->id,
        'nama_klasifikasi' => 'Sub Klasifikasi',
    ]);

    $response->assertRedirect(route('admin.classifications.index'));
    $classification = ArchiveClassification::where('nama_klasifikasi', 'Sub Klasifikasi')->first();
    expect($classification)->not->toBeNull()
        ->and($classification->parent_id)->toBe($parent->id)
        ->and($classification->level)->toBe(2)
        ->and($classification->kode_klasifikasi)->toStartWith('PARENT.');
});

test('classification can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.classifications.update', $classification), [
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'nama_klasifikasi' => 'Updated Klasifikasi',
        'uraian' => 'Updated',
        'is_active' => false,
    ]);

    $response->assertRedirect(route('admin.classifications.index'));
    $this->assertDatabaseHas('archive_classifications', [
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'nama_klasifikasi' => 'Updated Klasifikasi',
        'is_active' => 0,
    ]);
});

test('classification can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.classifications.destroy', $classification));

    $response->assertRedirect(route('admin.classifications.index'));
    $this->assertSoftDeleted($classification);
});

test('validation errors shown when creating classification with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.classifications.store'), [
        'kode_klasifikasi' => '',
        'nama_klasifikasi' => '',
    ]);

    $response->assertSessionHasErrors(['kode_klasifikasi', 'nama_klasifikasi']);
});

test('guest is redirected when accessing classifications', function () {
    $response = $this->get(route('admin.classifications.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.classifications.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays classification details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.classifications.show', $classification));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/classifications/show')
        ->has('classification')
        ->has('stats')
        ->has('retentions')
    );
});

test('show page returns 404 for non-existent classification', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/classifications/NONEXIST');

    $response->assertNotFound();
});

test('classification cannot be deleted if it has archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'NA-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
    ]);

    $response = $this->actingAs($user)->delete(route('admin.classifications.destroy', $classification));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('archive_classifications', [
        'kode_klasifikasi' => $classification->kode_klasifikasi,
    ]);
});

test('classification cannot be deleted if it has children', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $parent = ArchiveClassification::factory()->create(['kode_klasifikasi' => 'PARENT', 'level' => 1, 'parent_id' => null]);
    ArchiveClassification::factory()->childOf($parent)->create();

    $response = $this->actingAs($user)->delete(route('admin.classifications.destroy', $parent));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('archive_classifications', [
        'kode_klasifikasi' => $parent->kode_klasifikasi,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    ArchiveClassification::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.classifications.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/classifications/index')
        ->has('stats')
        ->has('filters')
    );
});
