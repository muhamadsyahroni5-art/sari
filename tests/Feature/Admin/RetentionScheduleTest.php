<?php

use App\Enums\ArchiveStatus;
use App\Enums\RetentionFinalAction;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated retentions', function () {
    RetentionSchedule::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.retentions.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/retentions/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.retentions.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/retentions/create')
        ->has('classifications')
    );
});

test('retention can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.retentions.store'), [
        'classification_id' => $classification->id,
        'jenis_arsip' => 'Arsip Keuangan',
        'retensi_aktif_tahun' => 2,
        'retensi_inaktif_tahun' => 5,
        'nasib_akhir' => RetentionFinalAction::Musnah->value,
        'dasar_pertimbangan' => 'Berdasarkan peraturan',
    ]);

    $response->assertRedirect(route('admin.retentions.index'));
    $this->assertDatabaseHas('retention_schedules', [
        'classification_id' => $classification->id,
        'jenis_arsip' => 'Arsip Keuangan',
        'nasib_akhir' => RetentionFinalAction::Musnah->value,
    ]);
});

test('retention can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $retention = RetentionSchedule::factory()->create();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.retentions.update', $retention), [
        'classification_id' => $classification->id,
        'jenis_arsip' => 'Updated Jenis Arsip',
        'retensi_aktif_tahun' => 3,
        'retensi_inaktif_tahun' => 7,
        'nasib_akhir' => RetentionFinalAction::Permanen->value,
        'dasar_pertimbangan' => 'Updated pertimbangan',
        'is_active' => false,
    ]);

    $response->assertRedirect(route('admin.retentions.index'));
    $this->assertDatabaseHas('retention_schedules', [
        'id' => $retention->id,
        'jenis_arsip' => 'Updated Jenis Arsip',
        'is_active' => 0,
    ]);
});

test('retention can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $retention = RetentionSchedule::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.retentions.destroy', $retention));

    $response->assertRedirect(route('admin.retentions.index'));
    $this->assertSoftDeleted($retention);
});

test('validation errors shown when creating retention with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.retentions.store'), [
        'classification_id' => '',
        'jenis_arsip' => '',
        'retensi_aktif_tahun' => 'abc',
        'retensi_inaktif_tahun' => 'abc',
        'nasib_akhir' => 'invalid_value',
    ]);

    $response->assertSessionHasErrors(['classification_id', 'jenis_arsip', 'retensi_aktif_tahun', 'retensi_inaktif_tahun', 'nasib_akhir']);
});

test('guest is redirected when accessing retentions', function () {
    $response = $this->get(route('admin.retentions.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.retentions.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays retention details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $retention = RetentionSchedule::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.retentions.show', $retention));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/retentions/show')
        ->has('retention')
        ->has('stats')
        ->has('archives')
    );
});

test('show page returns 404 for non-existent retention', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/retentions/99999');

    $response->assertNotFound();
});

test('retention cannot be deleted if it has archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $retention = RetentionSchedule::factory()->create();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'NA-JRA-TEST-'.fake()->unique()->numerify('#####'),
        'judul_arsip' => 'Test Archive JRA',
        'kode_klasifikasi' => $retention->kode_klasifikasi,
        'retention_schedule_id' => $retention->id,
        'kode_unit' => 'UK-001',
        'tahun' => (int) date('Y'),
        'status' => ArchiveStatus::Active,
        'security_level_id' => $securityLevel->id,
    ]);

    $response = $this->actingAs($user)->delete(route('admin.retentions.destroy', $retention));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('retention_schedules', [
        'id' => $retention->id,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    RetentionSchedule::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.retentions.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/retentions/index')
        ->has('stats')
        ->has('filters')
    );
});

test('retention store sets is_active default to true', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $classification = ArchiveClassification::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.retentions.store'), [
        'classification_id' => $classification->id,
        'jenis_arsip' => 'Default Active',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'nasib_akhir' => RetentionFinalAction::DinilaiKembali->value,
    ]);

    $response->assertRedirect(route('admin.retentions.index'));
    $this->assertDatabaseHas('retention_schedules', [
        'jenis_arsip' => 'Default Active',
        'is_active' => 1,
    ]);
});
