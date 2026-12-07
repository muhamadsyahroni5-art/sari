<?php

use App\Enums\ArchiveStatus;
use App\Enums\RetentionFinalAction;
use App\Models\Archive;
use App\Models\GuardedArchive;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\User;
use App\Models\VitalArchiveEditRequest;
use App\Models\VitalArchiveRegister;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->firstOrFail();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->firstOrFail();
    $this->petugas = User::where('email', 'petugas@siadi.test')->firstOrFail();

    $this->retentionSchedule = RetentionSchedule::where('nasib_akhir', '!=', RetentionFinalAction::Musnah)->firstOrFail();
});

function makeVitalRegister(array $overrides = []): VitalArchiveRegister
{
    static $counter = 0;
    $counter++;

    $securityLevel = SecurityLevel::first();
    $retentionSchedule = RetentionSchedule::where('nasib_akhir', '!=', RetentionFinalAction::Musnah)->firstOrFail();

    $archive = Archive::create([
        'nomor_arsip' => 'VR-TEST-'.Str::random(6),
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Arsip Vital Test',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'retention_schedule_id' => $retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ]);

    return VitalArchiveRegister::create(array_merge([
        'archive_id' => $archive->id,
        'nomor_register' => 'VR-TEST-'.Str::random(10),
        'nomor_urut' => $counter,
        'jenis_item_series' => 'Laporan Keuangan',
        'media_simpan' => 'kertas',
        'volume' => '1 berkas',
        'unit_pengolah' => 'UK-001',
        'status_hukum' => 'milik negara',
        'metode_pelindungan' => ['duplication', 'digitization'],
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

// ==================== GUEST ====================

test('guest redirected for vital archives index', function () {
    $this->get(route('admin.vital-archives.index'))->assertRedirect(route('login'));
});

test('guest redirected for vital archives create', function () {
    $this->get(route('admin.vital-archives.create'))->assertRedirect(route('login'));
});

test('guest redirected for vital archives show', function () {
    $register = makeVitalRegister();
    $this->get(route('admin.vital-archives.show', $register))->assertRedirect(route('login'));
});

test('guest redirected for vital archives export pdf', function () {
    $this->get(route('admin.vital-archives.export-pdf'))->assertRedirect(route('login'));
});

test('guest redirected for vital archives export excel', function () {
    $this->get(route('admin.vital-archives.export-excel'))->assertRedirect(route('login'));
});

test('guest redirected for vital archives edit requests', function () {
    $this->get(route('admin.vital-archives.edit-requests'))->assertRedirect(route('login'));
});

test('guest cannot store vital archive', function () {
    $this->post(route('admin.vital-archives.store'), [])->assertRedirect(route('login'));
});

test('guest cannot destroy vital archive', function () {
    $register = makeVitalRegister();
    $this->delete(route('admin.vital-archives.destroy', $register))->assertRedirect(route('login'));
});

// ==================== AUTHORIZATION ====================

test('pimpinan can view vital archives index', function () {
    $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.index'))
        ->assertOk();
});

test('pimpinan cannot create vital archives', function () {
    $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.create'))
        ->assertForbidden();
});

test('pimpinan cannot store vital archives', function () {
    $this->actingAs($this->pimpinan)
        ->post(route('admin.vital-archives.store'), [])
        ->assertForbidden();
});

test('pimpinan can view vital archive', function () {
    $register = makeVitalRegister();
    $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.show', $register))
        ->assertOk();
});

test('pimpinan cannot edit vital archive', function () {
    $register = makeVitalRegister();
    $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.edit', $register))
        ->assertForbidden();
});

test('pimpinan cannot destroy vital archive', function () {
    $register = makeVitalRegister();
    $this->actingAs($this->pimpinan)
        ->delete(route('admin.vital-archives.destroy', $register))
        ->assertForbidden();
});

test('pimpinan can verify vital archive', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->pimpinan)
        ->post(route('admin.vital-archives.verify', $register), ['dasar_penetapan_vital' => 'SK Pimpinan'])
        ->assertSessionHas('success');
});

test('pimpinan can evaluate vital archive', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->pimpinan)
        ->post(route('admin.vital-archives.evaluate', $register), [
            'tgl_evaluasi_berikutnya' => now()->addYear()->format('Y-m-d'),
        ])
        ->assertSessionHas('success');
});

test('petugas_pengolah can access vital archives index', function () {
    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.index'))
        ->assertOk();
});

test('petugas_pengolah can access vital archives create', function () {
    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.create'))
        ->assertOk();
});

test('petugas_pengolah can view own unit vital archive', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.show', $register))
        ->assertOk();
});

test('petugas_pengolah cannot view other unit vital archive', function () {
    $register = makeVitalRegister(['unit_pengolah' => 'UK-001']);
    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.show', $register))
        ->assertForbidden();
});

test('admin_arsip cannot destroy vital archive', function () {
    $register = makeVitalRegister();
    $this->actingAs($this->adminArsip)
        ->delete(route('admin.vital-archives.destroy', $register))
        ->assertForbidden();
});

// ==================== INDEX ====================

test('vital archives index page displayed', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/vital-archives/index'));
});

test('vital archives index paginates results', function () {
    makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('registers.data'));
});

test('vital archives index shows filters', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index', ['search' => 'test', 'verified' => 'yes']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('filters'));
});

test('vital archives index has stats', function () {
    makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('stats'));
});

test('vital archives index filters by search', function () {
    makeVitalRegister(['nomor_register' => 'VR-SEARCHABLE-001']);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index', ['search' => 'SEARCHABLE']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('filters.search', 'SEARCHABLE'));
});

test('vital archives index filters by verified yes', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index', ['verified' => 'yes']))
        ->assertOk();
});

test('vital archives index filters by verified no', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.index', ['verified' => 'no']))
        ->assertOk();
});

test('petugas only sees own unit registers in index', function () {
    makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);

    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('registers.data', 1));
});

// ==================== CREATE ====================

test('vital archives create page displayed', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/vital-archives/create'));
});

test('vital archives create shows available archives', function () {
    $securityLevel = SecurityLevel::first();
    Archive::create([
        'nomor_arsip' => 'VR-CREATE-TEST',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'For Vital Register',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('archives', 1));
});

test('vital archives create with pre-selected archive', function () {
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'VR-PRESELECT',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Pre-selected Archive',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.create', ['archive_id' => $archive->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('selectedArchiveId', $archive->id));
});

// ==================== STORE ====================

test('vital archive can be stored', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-STORE-TEST',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Store Test Vital',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Neraca Keuangan',
            'media_simpan' => 'kertas',
            'volume' => '2 berkas',
            'unit_pengolah' => 'UK-001',
            'status_hukum' => 'milik negara',
            'metode_pelindungan' => ['duplication', 'digitization'],
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_registers', [
        'archive_id' => $archive->id,
        'jenis_item_series' => 'Neraca Keuangan',
    ]);
    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => ArchiveStatus::Active,
        'kategori_arsip' => 'vital',
    ]);
});

test('vital archive store requires valid archive', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => 99999,
        ]);

    $response->assertSessionHasErrors('archive_id');
});

test('vital archive store requires metode_pelindungan', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-NOPROTECT',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'No Protection Test',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Neraca',
            'media_simpan' => 'kertas',
            'volume' => '1',
            'unit_pengolah' => 'UK-001',
        ]);

    $response->assertSessionHasErrors('metode_pelindungan');
});

test('vital archive store fails when archive has no retention schedule', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-NO-JRA',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'No JRA Archive',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => null,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Neraca',
            'media_simpan' => 'kertas',
            'volume' => '1',
            'unit_pengolah' => 'UK-001',
            'metode_pelindungan' => ['duplication'],
        ]);

    $response->assertSessionHasErrors('archive_id');
});

test('vital archive store succeeds even when retention schedule nasib_akhir is musnah', function () {
    $musnahSchedule = RetentionSchedule::where('nasib_akhir', RetentionFinalAction::Musnah)->firstOrFail();
    $archive = Archive::create([
        'nomor_arsip' => 'VR-MUSNAH',
        'kode_klasifikasi' => $musnahSchedule->kode_klasifikasi,
        'judul_arsip' => 'Musnah Archive',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $musnahSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Neraca',
            'media_simpan' => 'kertas',
            'volume' => '1',
            'unit_pengolah' => 'UK-001',
            'metode_pelindungan' => ['duplication'],
        ]);

    $response->assertRedirect();
});

test('vital archive store generates nomor_register', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-GENNUM',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Generate Number Test',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Register Test',
            'media_simpan' => 'kertas',
            'volume' => '1',
            'unit_pengolah' => 'UK-001',
            'metode_pelindungan' => ['digitization'],
        ]);

    $register = VitalArchiveRegister::where('archive_id', $archive->id)->first();
    expect($register->nomor_register)->toMatch('/^VR-\d{4}-\d{5}$/');
});

test('vital archive store redirects to show', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-REDIRECT',
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Redirect Test',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Redirect Test',
            'media_simpan' => 'kertas',
            'volume' => '1',
            'unit_pengolah' => 'UK-001',
            'metode_pelindungan' => ['duplication'],
        ]);

    $register = VitalArchiveRegister::where('archive_id', $archive->id)->first();
    $response->assertRedirect(route('admin.vital-archives.show', $register));
});

// ==================== SHOW ====================

test('vital archive show page displayed', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.show', $register))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/vital-archives/show'));
});

test('vital archive show loads archive relation', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.show', $register))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('register.archive'));
});

// ==================== EDIT ====================

test('vital archive edit page displayed', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.edit', $register))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/vital-archives/edit'));
});

test('vital archive edit shows canChangeUnit for super_admin', function () {
    $register = makeVitalRegister();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.edit', $register))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('canChangeUnit', true));
});

test('vital archive edit shows canChangeUnit false for petugas_pengolah', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);

    $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.edit', $register))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('canChangeUnit', false));
});

// ==================== UPDATE ====================

test('vital archive can be updated by super_admin', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.vital-archives.update', $register), [
            'jenis_item_series' => 'Updated Series Name',
            'media_simpan' => 'digital',
            'volume' => '5 berkas',
        ]);

    $response->assertRedirect(route('admin.vital-archives.show', $register));
    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_registers', [
        'id' => $register->id,
        'jenis_item_series' => 'Updated Series Name',
        'media_simpan' => 'digital',
    ]);
});

test('vital archive update by petugas_pengolah creates edit request', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);

    $response = $this->actingAs($this->petugas)
        ->put(route('admin.vital-archives.update', $register), [
            'jenis_item_series' => 'Requested Change',
        ]);

    $response->assertRedirect(route('admin.vital-archives.index'));
    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_edit_requests', [
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'status' => 'pending',
    ]);
    $this->assertDatabaseMissing('vital_archive_registers', [
        'id' => $register->id,
        'jenis_item_series' => 'Requested Change',
    ]);
});

test('vital archive cannot be updated when verified by non-super-admin', function () {
    $register = makeVitalRegister(['verified_at' => now(), 'verified_by' => $this->superAdmin->id]);

    $response = $this->actingAs($this->adminArsip)
        ->put(route('admin.vital-archives.update', $register), [
            'jenis_item_series' => 'Should Fail',
        ]);

    $response->assertForbidden();
});

test('vital archive can be updated by super_admin even when verified', function () {
    $register = makeVitalRegister(['verified_at' => now(), 'verified_by' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.vital-archives.update', $register), [
            'jenis_item_series' => 'Super Admin Update Verified',
        ]);

    $response->assertRedirect(route('admin.vital-archives.show', $register));
    $this->assertDatabaseHas('vital_archive_registers', [
        'id' => $register->id,
        'jenis_item_series' => 'Super Admin Update Verified',
    ]);
});

// ==================== DESTROY ====================

test('vital archive can be destroyed by super_admin', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.vital-archives.destroy', $register));

    $response->assertRedirect(route('admin.vital-archives.index'));
    $response->assertSessionHas('success');
    $this->assertSoftDeleted('vital_archive_registers', ['id' => $register->id]);
    $this->assertDatabaseHas('archives', [
        'id' => $register->archive_id,
        'status' => ArchiveStatus::Active,
    ]);
});

test('hapus registrasi vital tidak mengubah status siklus hidup arsip', function () {
    $register = makeVitalRegister();
    $register->archive->update(['status' => ArchiveStatus::Inactive]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.vital-archives.destroy', $register))
        ->assertRedirect(route('admin.vital-archives.index'));

    expect($register->archive->fresh()->status)->toBe(ArchiveStatus::Inactive);
});

test('vital archive cannot be destroyed when verified by non-super-admin', function () {
    $register = makeVitalRegister(['verified_at' => now(), 'verified_by' => $this->superAdmin->id]);

    $response = $this->actingAs($this->adminArsip)
        ->delete(route('admin.vital-archives.destroy', $register));

    $response->assertForbidden();
});

test('vital archive can be destroyed by super_admin even when verified', function () {
    $register = makeVitalRegister(['verified_at' => now(), 'verified_by' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.vital-archives.destroy', $register));

    $response->assertSessionHas('success');
    $this->assertSoftDeleted('vital_archive_registers', ['id' => $register->id]);
});

// ==================== VERIFY ====================

test('vital archive can be verified with dasar_penetapan_vital', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.verify', $register), [
            'dasar_penetapan_vital' => 'SK Kepala Arsip No. 01/2026',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_registers', [
        'id' => $register->id,
        'verified_by' => $this->superAdmin->id,
    ]);
    $this->assertNotNull($register->fresh()->verified_at);
    $this->assertDatabaseHas('archives', [
        'id' => $register->archive_id,
        'dasar_penetapan_vital' => 'SK Kepala Arsip No. 01/2026',
    ]);
});

test('vital archive verify requires dasar_penetapan_vital', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.verify', $register), []);

    $response->assertSessionHasErrors('dasar_penetapan_vital');
});

// ==================== EVALUATE ====================

test('vital archive can be evaluated', function () {
    $register = makeVitalRegister();
    $nextEval = now()->addYear()->format('Y-m-d');

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.evaluate', $register), [
            'catatan' => 'Semua dokumen lengkap',
            'tgl_evaluasi_berikutnya' => $nextEval,
        ]);

    $response->assertSessionHas('success');
    $register->refresh();
    expect($register->tgl_evaluasi_terakhir->format('Y-m-d'))->toBe(now()->toDateString());
    expect($register->tgl_evaluasi_berikutnya->format('Y-m-d'))->toBe($nextEval);
});

test('vital archive evaluate requires tgl_evaluasi_berikutnya in the future', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.evaluate', $register), [
            'catatan' => 'Test',
            'tgl_evaluasi_berikutnya' => now()->subDay()->format('Y-m-d'),
        ]);

    $response->assertSessionHasErrors('tgl_evaluasi_berikutnya');
});

test('vital archive evaluate requires tgl_evaluasi_berikutnya', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.evaluate', $register), [
            'catatan' => 'Test',
        ]);

    $response->assertSessionHasErrors('tgl_evaluasi_berikutnya');
});

// ==================== PROTECTION ====================

test('vital archive protection can be updated', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.protection', $register), [
            'is_duplikasi' => true,
            'is_dispersal' => false,
            'is_digitalisasi' => true,
            'tingkat_keamanan_tambahan' => 'Ruang khusus',
        ]);

    $response->assertSessionHas('success');
    $register->refresh();
    expect($register->is_duplikasi)->toBeTrue();
    expect($register->is_dispersal)->toBeFalse();
    expect($register->is_digitalisasi)->toBeTrue();
    expect($register->tingkat_keamanan_tambahan)->toBe('Ruang khusus');
});

test('vital archive protection can be set without optional fields', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.protection', $register), []);

    $response->assertSessionHas('success');
});

// ==================== RECOVERY ====================

test('vital archive recovery plan can be updated', function () {
    $register = makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.recovery', $register), [
            'prioritas_recovery' => 'Tinggi',
            'rencana_penyelamatan' => 'Duplikasi ke server cadangan dan simpan di lokasi berbeda',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_registers', [
        'id' => $register->id,
        'prioritas_recovery' => 'Tinggi',
        'rencana_penyelamatan' => 'Duplikasi ke server cadangan dan simpan di lokasi berbeda',
    ]);
});

// ==================== EDIT REQUESTS ====================

test('edit requests index page displayed', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.edit-requests'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/vital-archives/edit-requests'));
});

test('edit requests index forbidden for pimpinan', function () {
    $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.edit-requests'))
        ->assertForbidden();
});

test('edit request can be approved by authorized user', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Approved Change'],
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.approve', $editRequest));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_edit_requests', [
        'id' => $editRequest->id,
        'status' => 'approved',
    ]);
});

test('edit request approval updates the register', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Changed via Approval'],
        'status' => 'pending',
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.approve', $editRequest));

    $this->assertDatabaseHas('vital_archive_registers', [
        'id' => $register->id,
        'jenis_item_series' => 'Changed via Approval',
    ]);
});

test('edit request can be rejected', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Rejected Change'],
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.reject', $editRequest), [
            'notes' => 'Data tidak sesuai',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_edit_requests', [
        'id' => $editRequest->id,
        'status' => 'rejected',
        'notes' => 'Data tidak sesuai',
    ]);
});

test('edit request cannot be approved twice', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Already Approved'],
        'status' => 'approved',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.approve', $editRequest));

    $response->assertSessionHas('error');
});

test('edit request cannot be rejected twice', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Already Rejected'],
        'status' => 'rejected',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.reject', $editRequest));

    $response->assertSessionHas('error');
});

test('edit request can be cancelled by requester', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Cancelled Change'],
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->petugas)
        ->post(route('admin.vital-archives.edit-requests.cancel', $editRequest));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('vital_archive_edit_requests', [
        'id' => $editRequest->id,
        'status' => 'cancelled',
    ]);
});

test('edit request cannot be cancelled by non-requester', function () {
    $register = makeVitalRegister();
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Wrong Cancel'],
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.vital-archives.edit-requests.cancel', $editRequest));

    $response->assertSessionHas('error');
});

test('edit request cannot be cancelled after approved', function () {
    $register = makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);
    $editRequest = VitalArchiveEditRequest::create([
        'vital_archive_register_id' => $register->id,
        'requested_by' => $this->petugas->id,
        'old_data' => $register->toArray(),
        'new_data' => ['jenis_item_series' => 'Too Late'],
        'status' => 'approved',
    ]);

    $response = $this->actingAs($this->petugas)
        ->post(route('admin.vital-archives.edit-requests.cancel', $editRequest));

    $response->assertSessionHas('error');
});

// ==================== EXPORT PDF ====================

test('vital archive export pdf by super_admin', function () {
    makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('vital archive export pdf by petugas_pengolah', function () {
    makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);

    $response = $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('vital archive export pdf by pimpinan', function () {
    makeVitalRegister();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

// ==================== EXPORT EXCEL ====================

test('vital archive export excel by super_admin', function () {
    makeVitalRegister();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.vital-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('vital archive export excel by petugas_pengolah', function () {
    makeVitalRegister(['unit_pengolah' => $this->petugas->kode_unit]);

    $response = $this->actingAs($this->petugas)
        ->get(route('admin.vital-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('vital archive export excel by pimpinan', function () {
    makeVitalRegister();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.vital-archives.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
});

test('perintah normalisasi memindahkan status vital lama ke kategori', function () {
    $schedule = $this->retentionSchedule;
    $archive = Archive::create([
        'nomor_arsip' => 'VR-NORMALIZE-'.Str::random(6),
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Arsip Vital Lama',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $schedule->id,
        'status' => ArchiveStatus::Vital,
        'created_by' => $this->superAdmin->id,
    ]);

    $this->artisan('app:normalize-archive-vital', ['--dry-run' => true])->assertSuccessful();

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Vital)
        ->and($archive->fresh()->kategori_arsip)->toBe('biasa');

    $this->artisan('app:normalize-archive-vital')->assertSuccessful();

    expect($archive->fresh()->kategori_arsip)->toBe('vital')
        ->and($archive->fresh()->status->value)->toBe($schedule->statusForYear(2026)->value);
});

test('petugas tidak dapat meregistrasi arsip vital dari unit lain', function () {
    $archive = Archive::create([
        'nomor_arsip' => 'VR-UNIT-'.Str::random(6),
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Arsip Unit Lain',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'retention_schedule_id' => $this->retentionSchedule->id,
        'status' => ArchiveStatus::Active,
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->petugas)
        ->post(route('admin.vital-archives.store'), [
            'archive_id' => $archive->id,
            'jenis_item_series' => 'Neraca Keuangan',
            'media_simpan' => 'kertas',
            'volume' => '1 berkas',
            'unit_pengolah' => 'UK-008',
            'metode_pelindungan' => ['duplication'],
        ])
        ->assertNotFound();

    $this->assertDatabaseMissing('vital_archive_registers', ['archive_id' => $archive->id]);
});

test('hapus registrasi vital mengembalikan kategori arsip menjadi biasa', function () {
    $register = makeVitalRegister();
    $register->archive->update(['kategori_arsip' => 'vital']);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.vital-archives.destroy', $register))
        ->assertRedirect(route('admin.vital-archives.index'));

    expect($register->archive->fresh()->kategori_arsip)->toBe('biasa');
});

test('hapus registrasi vital mempertahankan kategori terjaga bila masih ada register terjaga', function () {
    $register = makeVitalRegister();
    $register->archive->update(['kategori_arsip' => 'vital']);

    GuardedArchive::create([
        'archive_id' => $register->archive_id,
        'kategori' => 'kependudukan',
        'nomor_register' => 'GA-VITAL-'.Str::random(6),
        'status' => 'identified',
        'unit_pengolah' => 'UK-001',
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.vital-archives.destroy', $register))
        ->assertRedirect(route('admin.vital-archives.index'));

    expect($register->archive->fresh()->kategori_arsip)->toBe('terjaga');
});
