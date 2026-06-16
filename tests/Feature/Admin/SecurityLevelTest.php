<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\SecurityLevel;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated security levels', function () {
    SecurityLevel::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.security-levels.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/security-levels/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.security-levels.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/security-levels/create'));
});

test('security level can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.security-levels.store'), [
        'kode_keamanan' => 'SK-TEST',
        'nama_tingkat' => 'Testing Level',
        'level' => 2,
        'deskripsi' => 'Testing SKKA',
    ]);

    $response->assertRedirect(route('admin.security-levels.index'));
    $this->assertDatabaseHas('security_levels', [
        'kode_keamanan' => 'SK-TEST',
        'nama_tingkat' => 'Testing Level',
    ]);
});

test('security level can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.security-levels.update', $securityLevel), [
        'nama_tingkat' => 'Updated Level',
        'level' => 3,
        'deskripsi' => 'Updated',
        'is_active' => false,
    ]);

    $response->assertRedirect(route('admin.security-levels.index'));
    $this->assertDatabaseHas('security_levels', [
        'id' => $securityLevel->id,
        'nama_tingkat' => 'Updated Level',
        'is_active' => 0,
    ]);
});

test('security level can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.security-levels.destroy', $securityLevel));

    $response->assertRedirect(route('admin.security-levels.index'));
    $this->assertSoftDeleted($securityLevel);
});

test('validation errors shown when creating security level with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.security-levels.store'), [
        'kode_keamanan' => '',
        'nama_tingkat' => '',
        'level' => 'abc',
    ]);

    $response->assertSessionHasErrors(['kode_keamanan', 'nama_tingkat', 'level']);
});

test('guest is redirected when accessing security levels', function () {
    $response = $this->get(route('admin.security-levels.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.security-levels.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays security level details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.security-levels.show', $securityLevel));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/security-levels/show')
        ->has('securityLevel')
        ->has('stats')
        ->has('archives')
    );
});

test('show page returns 404 for non-existent security level', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/security-levels/99999');

    $response->assertNotFound();
});

test('security level cannot be deleted if it has archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::factory()->create();
    $classification = ArchiveClassification::factory()->create();

    Archive::create([
        'nomor_arsip' => 'NA-SKKA-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive SKKA',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
    ]);

    $response = $this->actingAs($user)->delete(route('admin.security-levels.destroy', $securityLevel));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('security_levels', [
        'id' => $securityLevel->id,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    SecurityLevel::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.security-levels.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/security-levels/index')
        ->has('stats')
        ->has('filters')
    );
});

test('security level store sets is_active default to true', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.security-levels.store'), [
        'kode_keamanan' => 'SK-DFL',
        'nama_tingkat' => 'Default Active',
        'level' => 1,
    ]);

    $response->assertRedirect(route('admin.security-levels.index'));
    $this->assertDatabaseHas('security_levels', [
        'kode_keamanan' => 'SK-DFL',
        'is_active' => 1,
    ]);
});
