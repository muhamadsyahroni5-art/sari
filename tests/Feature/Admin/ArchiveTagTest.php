<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\ArchiveTag;
use App\Models\SecurityLevel;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated tags', function () {
    ArchiveTag::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.tags.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/tags/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.tags.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/tags/create'));
});

test('tag can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.tags.store'), [
        'nama_tag' => 'Arsip Keuangan',
    ]);

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseHas('archive_tags', [
        'nama_tag' => 'Arsip Keuangan',
        'slug' => 'arsip-keuangan',
    ]);
});

test('tag can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $tag = ArchiveTag::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.tags.update', $tag), [
        'nama_tag' => 'Updated Tag',
    ]);

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseHas('archive_tags', [
        'id' => $tag->id,
        'nama_tag' => 'Updated Tag',
        'slug' => 'updated-tag',
    ]);
});

test('tag can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $tag = ArchiveTag::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.tags.destroy', $tag));

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseMissing('archive_tags', ['id' => $tag->id]);
});

test('validation errors shown when creating tag with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.tags.store'), [
        'nama_tag' => '',
    ]);

    $response->assertSessionHasErrors(['nama_tag']);
});

test('guest is redirected when accessing tags', function () {
    $response = $this->get(route('admin.tags.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.tags.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays tag details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $tag = ArchiveTag::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.tags.show', $tag));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/tags/show')
        ->has('tag')
        ->has('stats')
        ->has('archives')
    );
});

test('show page returns 404 for non-existent tag', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/tags/99999');

    $response->assertNotFound();
});

test('tag cannot be deleted if it has archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $tag = ArchiveTag::factory()->create();
    $classification = ArchiveClassification::factory()->create();
    $securityLevel = SecurityLevel::first();

    $archive = Archive::create([
        'nomor_arsip' => 'NA-TAG-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive Tag',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
    ]);

    $archive->tags()->attach($tag->id);

    $response = $this->actingAs($user)->delete(route('admin.tags.destroy', $tag));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('archive_tags', [
        'id' => $tag->id,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    ArchiveTag::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.tags.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/tags/index')
        ->has('stats')
        ->has('filters')
    );
});
