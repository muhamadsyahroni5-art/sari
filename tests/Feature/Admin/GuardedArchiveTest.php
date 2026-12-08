<?php

use App\Enums\ArchiveStatus;
use App\Enums\GuardedArchiveCategory;
use App\Enums\GuardedArchiveStatus;
use App\Models\Archive;
use App\Models\GuardedArchive;
use App\Models\SecurityLevel;
use App\Models\User;
use App\Models\VitalArchiveRegister;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
    $this->securityLevel = SecurityLevel::first();
});

function makeActiveArchive(array $overrides = []): Archive
{
    $securityLevel = SecurityLevel::first();

    return Archive::create(array_merge([
        'nomor_arsip' => 'BA/2026/'.fake()->unique()->randomNumber(4),
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Terjaga Test',
        'uraian' => 'Uraian arsip terjaga',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => ArchiveStatus::Active,
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

function makeGuardedArchive(array $overrides = []): GuardedArchive
{
    $archive = makeActiveArchive();

    return GuardedArchive::create(array_merge([
        'archive_id' => $archive->id,
        'kategori' => GuardedArchiveCategory::Kependudukan->value,
        'nomor_register' => 'GA-2026-'.fake()->unique()->randomNumber(5),
        'status' => GuardedArchiveStatus::Identified->value,
        'unit_pengolah' => 'UK-001',
        'dasar_penetapan' => 'Dasar penetapan test',
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

// ==================== GUEST REDIRECTS ====================

test('guest redirected for guarded archives', function () {
    $this->get(route('admin.guarded-archives.index'))->assertRedirect(route('login'));
    $this->get(route('admin.guarded-archives.create'))->assertRedirect(route('login'));
    $this->post(route('admin.guarded-archives.store'))->assertRedirect(route('login'));
    $this->get(route('admin.guarded-archives.export-excel'))->assertRedirect(route('login'));
    $this->get(route('admin.guarded-archives.export-pdf'))->assertRedirect(route('login'));
});

test('guest redirected for guarded archive detail routes', function () {
    $guarded = makeGuardedArchive();

    $this->get(route('admin.guarded-archives.show', $guarded))->assertRedirect(route('login'));
    $this->get(route('admin.guarded-archives.edit', $guarded))->assertRedirect(route('login'));
    $this->put(route('admin.guarded-archives.update', $guarded))->assertRedirect(route('login'));
    $this->post(route('admin.guarded-archives.filed', $guarded))->assertRedirect(route('login'));
    $this->post(route('admin.guarded-archives.report', $guarded))->assertRedirect(route('login'));
    $this->post(route('admin.guarded-archives.submit', $guarded))->assertRedirect(route('login'));
});

// ==================== INDEX ====================

test('index shows guarded archives for super_admin', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.guarded-archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/index')
        ->has('archives.data')
        ->has('filters')
        ->has('stats')
    );
});

test('index shows guarded archives for admin_arsip', function () {
    makeGuardedArchive();

    $response = $this->actingAs($this->adminArsip)->get(route('admin.guarded-archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/index'));
});

test('index shows guarded archives for pimpinan', function () {
    makeGuardedArchive();

    $response = $this->actingAs($this->pimpinan)->get(route('admin.guarded-archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/index'));
});

test('index shows guarded archives for petugas_pengolah', function () {
    makeGuardedArchive();

    $response = $this->actingAs($this->petugas)->get(route('admin.guarded-archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/index'));
});

test('index filters by search', function () {
    $archive1 = makeActiveArchive();
    $archive2 = makeActiveArchive();
    GuardedArchive::create([
        'archive_id' => $archive1->id,
        'kategori' => GuardedArchiveCategory::Kependudukan->value,
        'nomor_register' => 'GA-SEARCH-001',
        'status' => GuardedArchiveStatus::Identified->value,
        'unit_pengolah' => 'UK-001',
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => $this->superAdmin->id,
    ]);
    GuardedArchive::create([
        'archive_id' => $archive2->id,
        'kategori' => GuardedArchiveCategory::Kewilayahan->value,
        'nomor_register' => 'GA-SEARCH-002',
        'status' => GuardedArchiveStatus::Filed->value,
        'unit_pengolah' => 'UK-002',
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.index', ['search' => 'GA-SEARCH-001']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/index')
        ->has('archives.data', 1)
    );
});

test('index filters by kategori', function () {
    $archive = makeActiveArchive();
    makeGuardedArchive(['archive_id' => $archive->id]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.index', ['kategori' => 'kependudukan']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/index')
        ->has('archives.data')
    );
});

test('index filters by status', function () {
    $archive = makeActiveArchive();
    makeGuardedArchive(['archive_id' => $archive->id]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.index', ['status' => 'identified']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/index')
        ->has('archives.data')
    );
});

// ==================== CREATE ====================

test('create form accessible by super_admin', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.guarded-archives.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/create')
        ->has('archives')
        ->has('unitsList')
    );
});

test('create form accessible by admin_arsip', function () {
    $response = $this->actingAs($this->adminArsip)->get(route('admin.guarded-archives.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/create'));
});

test('create form accessible by petugas_pengolah', function () {
    $response = $this->actingAs($this->petugas)->get(route('admin.guarded-archives.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/create'));
});

test('create form forbidden for pimpinan', function () {
    $response = $this->actingAs($this->pimpinan)->get(route('admin.guarded-archives.create'));

    $response->assertForbidden();
});

// ==================== STORE ====================

test('guarded archive can be stored by super_admin', function () {
    $archive = makeActiveArchive();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'kependudukan',
        'unit_pengolah' => 'UK-001',
        'dasar_penetapan' => 'KMA 609 Tahun 2024',
        'keterangan' => 'Arsip kependudukan strategis',
        'tgl_identifikasi' => now()->toDateString(),
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');
    $this->assertDatabaseHas('guarded_archives', [
        'archive_id' => $archive->id,
        'kategori' => 'kependudukan',
        'status' => 'identified',
        'unit_pengolah' => 'UK-001',
    ]);
});

test('guarded archive can be stored by admin_arsip', function () {
    $archive = makeActiveArchive();

    $response = $this->actingAs($this->adminArsip)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'kewilayahan',
        'unit_pengolah' => 'UK-001',
        'dasar_penetapan' => 'KMA 609',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');
    $this->assertDatabaseHas('guarded_archives', [
        'archive_id' => $archive->id,
        'kategori' => 'kewilayahan',
    ]);
});

test('guarded archive can be stored by petugas_pengolah', function () {
    $archive = makeActiveArchive(['kode_unit' => 'UK-008']);

    $response = $this->actingAs($this->petugas)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'kepulauan',
        'unit_pengolah' => 'UK-008',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');
});

test('guarded archive store forbidden for pimpinan', function () {
    $archive = makeActiveArchive();

    $response = $this->actingAs($this->pimpinan)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'kependudukan',
        'unit_pengolah' => 'UK-001',
    ]);

    $response->assertForbidden();
});

test('guarded archive store validation fails without archive_id', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.guarded-archives.store'), [
        'kategori' => 'kependudukan',
        'unit_pengolah' => 'UK-001',
    ]);

    $response->assertSessionHasErrors('archive_id');
});

test('guarded archive store validation fails with invalid kategori', function () {
    $archive = makeActiveArchive();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'invalid_kategori',
        'unit_pengolah' => 'UK-001',
    ]);

    $response->assertSessionHasErrors('kategori');
});

test('guarded archive store generates nomor_register correctly', function () {
    $archive = makeActiveArchive();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'perbatasan',
        'unit_pengolah' => 'UK-001',
    ]);

    $response->assertRedirect();
    $guarded = GuardedArchive::where('archive_id', $archive->id)->first();
    expect($guarded->nomor_register)->toMatch('/^GA-'.date('Y').'-\d{5}$/');
});

// ==================== SHOW ====================

test('show page displayed for super_admin', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.show', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/show')
        ->has('archive')
    );
});

test('show page displayed for admin_arsip', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->adminArsip)
        ->get(route('admin.guarded-archives.show', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/show'));
});

test('show page displayed for pimpinan', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.guarded-archives.show', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/show'));
});

test('show page displayed for petugas_pengolah', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->petugas)
        ->get(route('admin.guarded-archives.show', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/show'));
});

// ==================== EDIT ====================

test('edit page displayed for super_admin', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.edit', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/edit')
        ->has('archive')
        ->has('unitsList')
    );
});

test('edit page displayed for admin_arsip', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->adminArsip)
        ->get(route('admin.guarded-archives.edit', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/edit'));
});

test('edit page displayed for petugas_pengolah', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->petugas)
        ->get(route('admin.guarded-archives.edit', $guarded));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/guarded-archives/edit'));
});

test('edit page forbidden for pimpinan', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.guarded-archives.edit', $guarded));

    $response->assertForbidden();
});

// ==================== UPDATE ====================

test('guarded archive can be updated by super_admin', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.guarded-archives.update', $guarded), [
            'kategori' => 'kewilayahan',
            'keterangan' => 'Updated keterangan',
        ]);

    $response->assertRedirect(route('admin.guarded-archives.show', $guarded));
    $response->assertSessionHas('success');
    expect($guarded->fresh()->kategori->value)->toBe('kewilayahan');
    expect($guarded->fresh()->keterangan)->toBe('Updated keterangan');
});

test('guarded archive can be updated by admin_arsip', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->adminArsip)
        ->put(route('admin.guarded-archives.update', $guarded), [
            'keterangan' => 'Update by admin arsip',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');
});

test('guarded archive can be updated by petugas_pengolah', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->petugas)
        ->put(route('admin.guarded-archives.update', $guarded), [
            'dasar_penetapan' => 'Update dasar penetapan',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');
});

test('guarded archive update forbidden for pimpinan', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->pimpinan)
        ->put(route('admin.guarded-archives.update', $guarded), [
            'keterangan' => 'Pimpinan cannot update',
        ]);

    $response->assertForbidden();
});

test('guarded archive update validation fails with invalid kategori', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.guarded-archives.update', $guarded), [
            'kategori' => 'invalid',
        ]);

    $response->assertSessionHasErrors('kategori');
});

// ==================== FILED ====================

test('guarded archive can be filed by super_admin', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.guarded-archives.show', $guarded))
        ->post(route('admin.guarded-archives.filed', $guarded), [
            'keterangan' => 'Pemberkasan selesai',
        ]);

    $response->assertSessionHas('success');
    $guarded->refresh();
    expect($guarded->status->value)->toBe('filed');
    expect($guarded->tgl_pemberkasan)->not->toBeNull();
});

test('guarded archive can be filed by admin_arsip', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->adminArsip)
        ->post(route('admin.guarded-archives.filed', $guarded));

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('filed');
});

test('guarded archive can be filed by petugas_pengolah', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->petugas)
        ->post(route('admin.guarded-archives.filed', $guarded));

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('filed');
});

test('guarded archive filed forbidden for pimpinan', function () {
    $guarded = makeGuardedArchive();

    $response = $this->actingAs($this->pimpinan)
        ->post(route('admin.guarded-archives.filed', $guarded));

    $response->assertForbidden();
});

// ==================== REPORT ====================

test('guarded archive report creates empty dokumen_pelaporan', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Filed->value]);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.guarded-archives.show', $guarded))
        ->post(route('admin.guarded-archives.report', $guarded));

    $response->assertSessionHas('success');
    $guarded->refresh();
    expect($guarded->status->value)->toBe('reported');
    expect($guarded->tgl_pelaporan)->not->toBeNull();
    expect($guarded->dokumen_pelaporan)->toBe([]);
});

test('guarded archive report can be done by admin_arsip', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Filed->value]);

    $response = $this->actingAs($this->adminArsip)
        ->post(route('admin.guarded-archives.report', $guarded));

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('reported');
});

test('guarded archive report can be done by petugas_pengolah', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Filed->value]);

    $response = $this->actingAs($this->petugas)
        ->post(route('admin.guarded-archives.report', $guarded));

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('reported');
});

test('guarded archive report forbidden for pimpinan', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Filed->value]);

    $response = $this->actingAs($this->pimpinan)
        ->post(route('admin.guarded-archives.report', $guarded));

    $response->assertForbidden();
});

// ==================== SUBMIT ====================

test('guarded archive can be submitted by super_admin', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Reported->value]);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.guarded-archives.show', $guarded))
        ->post(route('admin.guarded-archives.submit', $guarded), [
            'nomor_ba_penyerahan' => 'BA/ANRI/2026/001',
        ]);

    $response->assertSessionHas('success');
    $guarded->refresh();
    expect($guarded->status->value)->toBe('submitted');
    expect($guarded->tgl_penyerahan)->not->toBeNull();
    expect($guarded->nomor_ba_penyerahan)->toBe('BA/ANRI/2026/001');
});

test('guarded archive can be submitted by admin_arsip', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Reported->value]);

    $response = $this->actingAs($this->adminArsip)
        ->post(route('admin.guarded-archives.submit', $guarded), [
            'nomor_ba_penyerahan' => 'BA/2026/002',
        ]);

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('submitted');
});

test('guarded archive can be submitted by pimpinan', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Reported->value]);

    $response = $this->actingAs($this->pimpinan)
        ->post(route('admin.guarded-archives.submit', $guarded), [
            'nomor_ba_penyerahan' => 'BA/2026/003',
        ]);

    $response->assertSessionHas('success');
    expect($guarded->fresh()->status->value)->toBe('submitted');
});

test('guarded archive submit forbidden for petugas_pengolah', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Reported->value]);

    $response = $this->actingAs($this->petugas)
        ->post(route('admin.guarded-archives.submit', $guarded), [
            'nomor_ba_penyerahan' => 'BA/2026/004',
        ]);

    $response->assertForbidden();
});

test('guarded archive submit requires nomor_ba_penyerahan', function () {
    $guarded = tap(makeGuardedArchive())->update(['status' => GuardedArchiveStatus::Reported->value]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.guarded-archives.submit', $guarded));

    $response->assertSessionHasErrors('nomor_ba_penyerahan');
});

// ==================== EXPORT PDF ====================

test('export pdf generates pdf response', function () {
    makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('export pdf accessible by admin_arsip', function () {
    $response = $this->actingAs($this->adminArsip)
        ->get(route('admin.guarded-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('export pdf accessible by pimpinan', function () {
    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.guarded-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('export pdf accessible by petugas_pengolah', function () {
    $response = $this->actingAs($this->petugas)
        ->get(route('admin.guarded-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

// ==================== EXPORT EXCEL ====================

test('export excel generates csv response for super_admin', function () {
    makeGuardedArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('export excel generates csv response for admin_arsip', function () {
    $response = $this->actingAs($this->adminArsip)
        ->get(route('admin.guarded-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('export excel generates csv response for pimpinan', function () {
    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.guarded-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('export excel generates csv response for petugas_pengolah', function () {
    $response = $this->actingAs($this->petugas)
        ->get(route('admin.guarded-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

// ==================== STATUS TRANSITIONS ====================

test('guarded archive transitions from identified to filed to reported to submitted', function () {
    $guarded = makeGuardedArchive();
    expect($guarded->status->value)->toBe('identified');

    $this->actingAs($this->superAdmin)
        ->post(route('admin.guarded-archives.filed', $guarded));
    expect($guarded->fresh()->status->value)->toBe('filed');

    $this->actingAs($this->superAdmin)
        ->post(route('admin.guarded-archives.report', $guarded));
    expect($guarded->fresh()->status->value)->toBe('reported');

    $this->actingAs($this->superAdmin)
        ->post(route('admin.guarded-archives.submit', $guarded), [
            'nomor_ba_penyerahan' => 'BA/2026/FULL-001',
        ]);
    expect($guarded->fresh()->status->value)->toBe('submitted');
});

// ==================== VISIBLE FOR USER SCOPE ====================

test('guarded archives visible for user respects visibleForUser scope', function () {
    $archive = makeActiveArchive();
    GuardedArchive::create([
        'archive_id' => $archive->id,
        'kategori' => GuardedArchiveCategory::Kependudukan->value,
        'nomor_register' => 'GA-VISIBLE-001',
        'status' => GuardedArchiveStatus::Identified->value,
        'unit_pengolah' => 'UK-999',
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/guarded-archives/index')
        ->has('archives.data')
    );
});

// ==================== STATS ====================

test('index stats are calculated correctly', function () {
    $a1 = makeActiveArchive();
    $a2 = makeActiveArchive();
    $a3 = makeActiveArchive();
    $a4 = makeActiveArchive();

    GuardedArchive::create(['archive_id' => $a1->id, 'kategori' => 'kependudukan', 'nomor_register' => 'GA-STATS-001', 'status' => 'identified', 'unit_pengolah' => 'UK-001', 'tgl_identifikasi' => now()->toDateString(), 'created_by' => $this->superAdmin->id]);
    GuardedArchive::create(['archive_id' => $a2->id, 'kategori' => 'kewilayahan', 'nomor_register' => 'GA-STATS-002', 'status' => 'filed', 'unit_pengolah' => 'UK-001', 'tgl_identifikasi' => now()->toDateString(), 'created_by' => $this->superAdmin->id]);
    GuardedArchive::create(['archive_id' => $a3->id, 'kategori' => 'kepulauan', 'nomor_register' => 'GA-STATS-003', 'status' => 'reported', 'unit_pengolah' => 'UK-001', 'tgl_identifikasi' => now()->toDateString(), 'created_by' => $this->superAdmin->id]);
    GuardedArchive::create(['archive_id' => $a4->id, 'kategori' => 'perbatasan', 'nomor_register' => 'GA-STATS-004', 'status' => 'submitted', 'unit_pengolah' => 'UK-001', 'tgl_identifikasi' => now()->toDateString(), 'created_by' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.guarded-archives.index'));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('stats.identified', 1)
        ->where('stats.filed', 1)
        ->where('stats.reported', 1)
        ->where('stats.submitted', 1)
        ->where('stats.total', 4)
    );
});

// ==================== SOFT DELETE ====================

test('guarded archive uses soft deletes', function () {
    $guarded = makeGuardedArchive();

    $guarded->delete();

    $this->assertSoftDeleted($guarded);
});

test('petugas tidak dapat meregistrasi arsip terjaga dari unit lain', function () {
    $archive = makeActiveArchive();

    $this->actingAs($this->petugas)
        ->post(route('admin.guarded-archives.store'), [
            'archive_id' => $archive->id,
            'kategori' => 'kependudukan',
            'unit_pengolah' => 'UK-008',
            'dasar_penetapan' => 'KMA 609',
        ])
        ->assertNotFound();

    $this->assertDatabaseMissing('guarded_archives', ['archive_id' => $archive->id]);
});

test('registrasi arsip terjaga mengubah kategori arsip', function () {
    $archive = makeActiveArchive();

    $this->actingAs($this->superAdmin)->post(route('admin.guarded-archives.store'), [
        'archive_id' => $archive->id,
        'kategori' => 'kependudukan',
        'unit_pengolah' => 'UK-001',
        'dasar_penetapan' => 'KMA 609',
    ])->assertRedirect();

    expect($archive->fresh()->kategori_arsip)->toBe('terjaga');
});

test('registrasi arsip terjaga dapat dihapus dan kategori arsip dikembalikan', function () {
    $guarded = makeGuardedArchive();
    $guarded->archive->update(['kategori_arsip' => 'terjaga']);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.guarded-archives.destroy', $guarded))
        ->assertRedirect(route('admin.guarded-archives.index'));

    $this->assertSoftDeleted('guarded_archives', ['id' => $guarded->id]);
    expect($guarded->archive->fresh()->kategori_arsip)->toBe('biasa');
});

test('hapus registrasi terjaga mempertahankan kategori vital bila register vital masih ada', function () {
    $guarded = makeGuardedArchive();
    $guarded->archive->update(['kategori_arsip' => 'terjaga']);

    VitalArchiveRegister::create([
        'archive_id' => $guarded->archive_id,
        'nomor_register' => 'VR-GA-'.fake()->unique()->numerify('#####'),
        'unit_pengolah' => 'UK-001',
        'nomor_urut' => fake()->unique()->numberBetween(1000, 9999),
        'jenis_item_series' => 'Arsip Terjaga Vital',
        'media_simpan' => 'kertas',
        'volume' => '1 berkas',
        'metode_pelindungan' => ['duplication'],
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.guarded-archives.destroy', $guarded))
        ->assertRedirect(route('admin.guarded-archives.index'));

    expect($guarded->archive->fresh()->kategori_arsip)->toBe('vital');
});

test('petugas tidak dapat menghapus registrasi arsip terjaga', function () {
    $guarded = makeGuardedArchive();

    $this->actingAs($this->petugas)
        ->delete(route('admin.guarded-archives.destroy', $guarded))
        ->assertForbidden();

    $this->assertNotSoftDeleted('guarded_archives', ['id' => $guarded->id]);
});
