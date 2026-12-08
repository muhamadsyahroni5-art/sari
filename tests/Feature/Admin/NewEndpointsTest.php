<?php

use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveClassification;
use App\Models\ArchiveDisposal;
use App\Models\ArchiveTag;
use App\Models\Digitization;
use App\Models\Disposition;
use App\Models\GuardedArchive;
use App\Models\IncomingLetter;
use App\Models\OcrResult;
use App\Models\OutgoingLetter;
use App\Models\RetentionSchedule;
use App\Models\SavedReport;
use App\Models\SecurityLevel;
use App\Models\Unit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

function makeArchive(array $overrides = []): Archive
{
    $securityLevel = SecurityLevel::first();

    return Archive::create(array_merge([
        'nomor_arsip' => 'ARSIP-TEST-'.Str::random(6),
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Arsip Test',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

function makeDigitization(): Digitization
{
    $archive = makeArchive();

    return Digitization::create([
        'nomor_register' => 'REG-TEST-'.Str::random(6),
        'archive_id' => $archive->id,
        'status' => 'register',
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ]);
}

function makeDisposition(): Disposition
{
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $letter = IncomingLetter::create([
        'nomor_agenda' => 'AGENDA-TEST-'.Str::random(6),
        'nomor_surat' => 'SURAT-TEST-'.Str::random(6),
        'tanggal_surat' => now(),
        'tanggal_diterima' => now(),
        'pengirim' => 'Test Pengirim',
        'perihal' => 'Test Perihal',
        'kode_klasifikasi' => '610',
        'kode_unit_tujuan' => 'UK-001',
        'status' => 'verified',
        'created_by' => $user->id,
    ]);

    $unit = Unit::where('kode_unit', 'UK-008')->first();

    return Disposition::create([
        'nomor_disposisi' => 'DSP-TEST-'.Str::random(6),
        'incoming_letter_id' => $letter->id,
        'dari_user_id' => $user->id,
        'kepada_kode_unit' => $unit->kode_unit,
        'catatan_instruksi' => 'Test Instruksi',
        'status' => 'new',
    ]);
}

function makeDisposal(array $overrides = []): ArchiveDisposal
{
    $archive = makeArchive();
    $archive->update(['status' => 'inactive']);

    return ArchiveDisposal::create(array_merge([
        'nomor_usul' => 'USUL-TEST-'.Str::random(6),
        'archive_id' => $archive->id,
        'jenis' => 'musnah',
        'status' => 'approved',
        'alasan' => 'Test alasan penyusutan',
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

// ==================== DASHBOARD ====================

test('dashboard pimpinan page displayed', function () {
    $response = $this->actingAs($this->pimpinan)->get(route('admin.dashboard.pimpinan'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/dashboard/pimpinan'));
});

test('dashboard arsip page displayed', function () {
    $response = $this->actingAs($this->adminArsip)->get(route('admin.dashboard.arsip'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/dashboard/arsip'));
});

test('dashboard surat page displayed with stats', function () {
    IncomingLetter::create([
        'nomor_agenda' => 'AGENDA-DS-001',
        'nomor_surat' => 'SURAT-DS-001',
        'tanggal_surat' => now(),
        'tanggal_diterima' => now(),
        'pengirim' => 'Pengirim Dashboard',
        'perihal' => 'Perihal Dashboard',
        'kode_klasifikasi' => '610',
        'kode_unit_tujuan' => 'UK-001',
        'status' => 'verified',
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.dashboard.surat'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/surat/dashboard')
            ->where('stats.incoming_total', 1)
            ->has('trend.labels'));
});

test('guest redirected for dashboard surat', function () {
    $this->get(route('admin.dashboard.surat'))->assertRedirect(route('login'));
});

// ==================== ARCHIVES ====================

test('archives aktif page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.archives.aktif'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/aktif'));
});

test('archives inaktif page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.archives.inaktif'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/inaktif'));
});

test('archive can generate qr', function () {
    $archive = makeArchive();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.archives.generate-qr', $archive));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/qr'));
});

test('archive export pdf page displayed', function () {
    $archive = makeArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.archives.export-pdf', $archive));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

// ==================== DIGITIZATION WORKFLOW ====================

test('berita acara alih media dapat dicetak', function () {
    $digitization = makeDigitization();

    $this->actingAs($this->superAdmin)
        ->get(route('admin.digitizations.berita-acara', $digitization))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('digitization can be scanned', function () {
    $digitization = makeDigitization();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.digitizations.scan', $digitization));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('digitizations', [
        'id' => $digitization->id,
        'status' => 'scan',
    ]);
});

test('digitization can be ocr processed', function () {
    $digitization = tap(makeDigitization())->update(['status' => 'scan']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.digitizations.ocr', $digitization));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('digitizations', [
        'id' => $digitization->id,
        'status' => 'ocr',
    ]);
    $this->assertDatabaseHas('ocr_results', [
        'digitization_id' => $digitization->id,
    ]);
});

test('digitization qc page displayed', function () {
    $digitization = tap(makeDigitization())->update(['status' => 'ocr']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.digitizations.qc', $digitization));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/digitizations/qc'));
});

test('digitization qc can be approved', function () {
    $digitization = tap(makeDigitization())->update(['status' => 'ocr']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.digitizations.qc-approve', $digitization));

    $response->assertSessionHas('success');
});

test('digitization qc can be rejected', function () {
    $digitization = tap(makeDigitization())->update(['status' => 'ocr']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.digitizations.qc-reject', $digitization));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('digitizations', [
        'id' => $digitization->id,
        'status' => 'revision',
    ]);
});

test('digitization report page displayed', function () {
    $digitization = makeDigitization();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.digitizations.report', $digitization));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/digitizations/report'));
});

// ==================== DISPOSITIONS ====================

test('disposition create page shows eligible incoming letters and excludes UK-010', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $draftLetter = IncomingLetter::create([
        'nomor_agenda' => 'AGENDA-TEST-'.Str::random(6),
        'nomor_surat' => 'SURAT-TEST-'.Str::random(6),
        'tanggal_surat' => now(),
        'tanggal_diterima' => now(),
        'pengirim' => 'Test Pengirim',
        'perihal' => 'Perihal Draft',
        'kode_klasifikasi' => '610',
        'kode_unit_tujuan' => 'UK-001',
        'status' => 'draft',
        'created_by' => $user->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.dispositions.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/dispositions/create')
        ->where('incomingLetters', fn ($letters) => collect($letters)->contains(
            fn ($l) => $l['nomor_agenda'] === $draftLetter->nomor_agenda && $l['status'] === 'draft'
        ))
        ->where('units', fn ($units) => collect($units)->every(fn ($u) => $u['kode_unit'] !== 'UK-010')));
});

test('disposition edit page displayed', function () {
    $disposition = makeDisposition();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.dispositions.edit', $disposition));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/dispositions/edit'));
});

test('disposition can be updated', function () {
    $disposition = makeDisposition();
    $unit = Unit::where('kode_unit', '!=', $disposition->kepada_kode_unit)->first();

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.dispositions.update', $disposition), [
            'catatan_instruksi' => 'Instruksi terbaru',
            'kode_unit_tujuan' => [$unit->kode_unit],
            'jenis_instruksi' => 'koordinasi',
            'deadline_tindak_lanjut' => now()->addDays(7)->format('Y-m-d'),
        ]);

    $response->assertRedirect(route('admin.dispositions.index'));
    $response->assertSessionHas('success');
});

test('disposition can be cancelled', function () {
    $disposition = makeDisposition();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.dispositions.cancel', $disposition));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('dispositions', [
        'id' => $disposition->id,
        'status' => 'cancelled',
    ]);
});

// ==================== DISPOSALS ====================

test('disposal can be destroyed by super_admin', function () {
    $archiveDisposal = makeDisposal();

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.disposals.index'))
        ->post(route('admin.disposals.destroy', $archiveDisposal));

    if ($response->isForbidden()) {
        dump($response->content());
        throw new RuntimeException('Forbidden: '.$response->status());
    }

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'destroyed',
    ]);
    $this->assertSoftDeleted('archives', [
        'id' => $archiveDisposal->archive_id,
        'status' => 'destroyed',
        'storage_location_id' => null,
    ]);
});

test('disposal cannot be destroyed by pimpinan', function () {
    $archiveDisposal = makeDisposal();

    $response = $this->actingAs($this->pimpinan)
        ->post(route('admin.disposals.destroy', $archiveDisposal));

    $response->assertForbidden();
});

test('disposal can be transferred by super_admin', function () {
    $archiveDisposal = makeDisposal(['jenis' => 'serah']);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.disposals.index'))
        ->post(route('admin.disposals.transfer', $archiveDisposal));

    if ($response->isForbidden()) {
        dump($response->content());
        throw new RuntimeException('Forbidden: '.$response->status());
    }

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'transferred',
    ]);
    $this->assertDatabaseHas('archives', [
        'id' => $archiveDisposal->archive_id,
        'status' => 'permanent',
        'storage_location_id' => null,
    ]);
});

test('disposal cannot be transferred by admin_arsip', function () {
    $archiveDisposal = makeDisposal(['jenis' => 'serah']);

    $response = $this->actingAs($this->adminArsip)
        ->post(route('admin.disposals.transfer', $archiveDisposal));

    $response->assertForbidden();
});

test('disposal show page displayed', function () {
    $archiveDisposal = makeDisposal();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.disposals.show', $archiveDisposal));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/disposals/show'));
});

test('disposal can be submitted by creator', function () {
    $archiveDisposal = makeDisposal(['status' => 'identified']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.submit', $archiveDisposal));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'proposed',
    ]);
});

test('disposal cannot be submitted by non-creator', function () {
    $archiveDisposal = makeDisposal([
        'status' => 'identified',
        'created_by' => User::where('email', 'petugas@siadi.test')->first()->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.submit', $archiveDisposal));

    $response->assertForbidden();
});

test('disposal can be reviewed by admin_arsip', function () {
    $archiveDisposal = makeDisposal(['status' => 'proposed']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.review', $archiveDisposal));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'reviewed',
    ]);
});

test('disposal can be approved after review', function () {
    $archiveDisposal = makeDisposal(['status' => 'reviewed']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.approve', $archiveDisposal));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'approved',
    ]);
});

test('disposal can be rejected by authorized user', function () {
    $archiveDisposal = makeDisposal(['status' => 'proposed']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.reject', $archiveDisposal), [
            'catatan' => 'Alasan tidak sesuai',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'rejected',
    ]);
});

test('disposal cannot be destroyed with wrong jenis', function () {
    $archiveDisposal = makeDisposal(['jenis' => 'serah']);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.destroy', $archiveDisposal));

    $response->assertForbidden();
});

test('disposal cannot be transferred with wrong jenis', function () {
    $archiveDisposal = makeDisposal();

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.transfer', $archiveDisposal));

    $response->assertForbidden();
});

test('disposal destroy auto-creates destruction report', function () {
    $archiveDisposal = makeDisposal();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.destroy', $archiveDisposal));

    $this->assertDatabaseHas('destruction_reports', [
        'archive_disposal_id' => $archiveDisposal->id,
    ]);
});

test('disposal transfer auto-creates transfer report', function () {
    $archiveDisposal = makeDisposal(['jenis' => 'serah']);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.transfer', $archiveDisposal));

    $this->assertDatabaseHas('transfer_reports', [
        'archive_disposal_id' => $archiveDisposal->id,
    ]);
});

// ==================== SETTINGS ====================

test('settings backup by super_admin', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.settings.backup'));

    // SQLite in-memory backup fails gracefully, MySQL succeeds
    if (config('database.default') === 'sqlite') {
        $response->assertSessionHas('error');
    } else {
        $response->assertSessionHas('success');
    }
});

test('settings restore by super_admin', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.settings.restore'));

    // SQLite in-memory restore fails gracefully, MySQL succeeds
    if (config('database.default') === 'sqlite') {
        $response->assertSessionHas('error');
    } else {
        $response->assertSessionHas('success');
    }
});

test('settings backup forbidden for pimpinan', function () {
    $response = $this->actingAs($this->pimpinan)
        ->post(route('admin.settings.backup'));

    $response->assertForbidden();
});

// ==================== REPORTS ====================

test('report export pdf page displayed', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.export-pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('report export excel page displayed', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.export-excel'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
});

test('report export records saved report when save requested', function () {
    Storage::fake('local');
    makeArchive();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.export-pdf.download', [
            'type' => 'archives',
            'date_from' => '2026-01-01',
            'date_to' => '2026-12-31',
            'save' => 1,
            'title' => 'Laporan Arsip Test',
        ]));

    $response->assertOk();
    $report = SavedReport::where('title', 'Laporan Arsip Test')->first();

    expect($report)->not->toBeNull()
        ->and($report->format)->toBe('pdf');

    Storage::disk('local')->assertExists($report->file_path);
});

test('report export is not recorded without save flag', function () {
    Storage::fake('local');

    $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.export-pdf.download', ['type' => 'archives']))
        ->assertOk();

    expect(SavedReport::count())->toBe(0);
});

// ==================== AUDIT LOGS ====================

test('audit log export page displayed', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.audit-logs.export'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
});

// ==================== TAGS ====================

test('tags index page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.tags.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/tags/index'));
});

test('tag create page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.tags.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/tags/create'));
});

test('tag can be created', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.tags.store'), [
        'nama_tag' => 'Tag Test Baru',
    ]);

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseHas('archive_tags', [
        'nama_tag' => 'Tag Test Baru',
    ]);
});

test('tag edit page displayed', function () {
    $tag = ArchiveTag::create(['nama_tag' => 'Tag Edit Test']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.tags.edit', $tag));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/tags/edit'));
});

test('tag can be updated', function () {
    $tag = ArchiveTag::create(['nama_tag' => 'Tag Update Test']);

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.tags.update', $tag), [
            'nama_tag' => 'Tag Updated',
        ]);

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseHas('archive_tags', [
        'id' => $tag->id,
        'nama_tag' => 'Tag Updated',
    ]);
});

test('tag can be deleted', function () {
    $tag = ArchiveTag::create(['nama_tag' => 'Tag To Delete']);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.tags.destroy', $tag));

    $response->assertRedirect(route('admin.tags.index'));
    $this->assertDatabaseMissing('archive_tags', ['id' => $tag->id]);
});

// ==================== OCR RESULTS ====================

test('ocr results index page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.ocr-results.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/ocr-results/index'));
});

test('ocr result show page displayed', function () {
    $digitization = makeDigitization();
    $ocrResult = OcrResult::create([
        'digitization_id' => $digitization->id,
        'status' => 'pending',
        'confidence_score' => 0,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.ocr-results.show', $ocrResult));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/ocr-results/show'));
});

test('ocr result can be reprocessed', function () {
    $digitization = makeDigitization();
    $ocrResult = OcrResult::create([
        'digitization_id' => $digitization->id,
        'status' => 'pending',
        'confidence_score' => 0,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.ocr-results.reprocess', $ocrResult));

    $response->assertSessionHas('success');
});

// ==================== NOTIFICATIONS ====================

test('notifications index page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.notifications.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/notifications/index'));
});

test('notification can be marked as read', function () {
    $notification = $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test notification'],
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.notifications.read', $notification->id));

    $response->assertSessionHas('success');
    $this->assertNotNull($notification->fresh()->read_at);
});

test('all notifications can be marked as read', function () {
    $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test 1'],
    ]);
    $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test 2'],
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.notifications.read-all'));

    $response->assertSessionHas('success');
    expect($this->superAdmin->notifications()->whereNull('read_at')->count())->toBe(0);
});

test('a notification can be deleted', function () {
    $notification = $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test notification'],
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.notifications.destroy', $notification->id));

    $response->assertSessionHas('success');
    expect($this->superAdmin->notifications()->count())->toBe(0);
});

test('all notifications can be deleted', function () {
    $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test 1'],
    ]);
    $this->superAdmin->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\Notifications\TestNotification',
        'data' => ['message' => 'Test 2'],
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.notifications.destroy-all'));

    $response->assertSessionHas('success');
    expect($this->superAdmin->notifications()->count())->toBe(0);
});

// ==================== MONITORING ====================

test('audit logs page displayed', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.audit-logs.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/audit-logs/index'));
});

// ==================== GUEST ====================

test('guest redirected for dashboard variants', function () {
    $this->get(route('admin.dashboard.pimpinan'))->assertRedirect(route('login'));
    $this->get(route('admin.dashboard.arsip'))->assertRedirect(route('login'));
});

test('guest redirected for audit logs', function () {
    $this->get(route('admin.audit-logs.index'))->assertRedirect(route('login'));
});

test('guest redirected for tags', function () {
    $this->get(route('admin.tags.index'))->assertRedirect(route('login'));
    $this->get(route('admin.tags.create'))->assertRedirect(route('login'));
});

test('guest redirected for notifications', function () {
    $this->get(route('admin.notifications.index'))->assertRedirect(route('login'));
});

// ==================== BUKU AGENDA ====================

test('agenda surat masuk page displayed with letters', function () {
    $letter = IncomingLetter::create([
        'nomor_agenda' => 'AGENDA-MASUK-001',
        'nomor_surat' => 'SURAT-MASUK-001',
        'tanggal_surat' => now(),
        'tanggal_diterima' => now(),
        'pengirim' => 'Pengirim Test',
        'perihal' => 'Perihal Test',
        'isi_ringkas' => 'Ringkasan Test',
        'kode_klasifikasi' => '610',
        'kode_unit_tujuan' => 'UK-001',
        'status' => 'verified',
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.agenda.incoming'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/agenda/index')
            ->where('type', 'masuk')
            ->has('letters', 1)
            ->where('letters.0.nomor_agenda', 'AGENDA-MASUK-001')
            ->where('letters.0.asal_surat', 'Pengirim Test')
            ->where('letters.0.penerima', $this->superAdmin->name));
});

test('agenda surat masuk filters by tanggal diterima', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.agenda.incoming', ['dari_tanggal' => now()->startOfMonth()->format('Y-m-d'), 'sampai_tanggal' => now()->format('Y-m-d')]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/agenda/index')
            ->has('letters'));
});

test('agenda surat keluar page displayed with letters', function () {
    OutgoingLetter::create([
        'nomor_agenda' => 'AGENDA-KELUAR-001',
        'nomor_surat' => 'SURAT-KELUAR-001',
        'tanggal_surat' => now(),
        'perihal' => 'Perihal Keluar',
        'isi_surat' => 'Isi surat keluar test',
        'tujuan' => 'Tujuan Test',
        'kode_klasifikasi' => '610',
        'kode_unit_pengirim' => 'UK-001',
        'status' => 'sent',
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.agenda.outgoing'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/agenda/index')
            ->where('type', 'keluar')
            ->has('letters', 1)
            ->where('letters.0.tujuan', 'Tujuan Test'));
});

test('agenda surat masuk export pdf generates pdf', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.agenda.incoming.export.pdf', ['dari_tanggal' => now()->startOfMonth()->format('Y-m-d')]))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('agenda surat keluar export pdf generates pdf', function () {
    $this->actingAs($this->superAdmin)
        ->get(route('admin.agenda.outgoing.export.pdf'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('guest redirected for agenda pages', function () {
    $this->get(route('admin.agenda.incoming'))->assertRedirect(route('login'));
    $this->get(route('admin.agenda.outgoing'))->assertRedirect(route('login'));
});

test('pemusnahan ditolak jika arsip sudah tidak inaktif', function () {
    $archiveDisposal = makeDisposal();
    $archiveDisposal->archive->update(['status' => 'permanent']);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.destroy', $archiveDisposal))
        ->assertSessionHas('error');

    $this->assertDatabaseHas('archive_disposals', [
        'id' => $archiveDisposal->id,
        'status' => 'approved',
    ]);
    $this->assertDatabaseHas('archives', [
        'id' => $archiveDisposal->archive_id,
        'status' => 'permanent',
    ]);
});

test('usulan penyusutan ganda ditolak', function () {
    $retention = RetentionSchedule::create([
        'classification_id' => ArchiveClassification::firstOrFail()->id,
        'kode_klasifikasi' => '610',
        'jenis_arsip' => 'Uji Ganda '.Str::random(6),
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 1,
        'nasib_akhir' => 'musnah',
        'is_active' => true,
    ]);

    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => $retention->id,
    ]);

    ArchiveDisposal::create([
        'nomor_usul' => 'USUL-DUP-'.Str::random(6),
        'archive_id' => $archive->id,
        'jenis' => 'musnah',
        'status' => 'proposed',
        'alasan' => 'Usulan pertama',
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-DUP-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'musnah',
            'alasan' => 'Usulan kedua',
        ])
        ->assertSessionHasErrors('archive_id');
});

function makeRetention(string $nasibAkhir): RetentionSchedule
{
    return RetentionSchedule::create([
        'classification_id' => ArchiveClassification::firstOrFail()->id,
        'kode_klasifikasi' => '610',
        'jenis_arsip' => 'Uji '.Str::random(8),
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 1,
        'nasib_akhir' => $nasibAkhir,
        'is_active' => true,
    ]);
}

test('usulan penyusutan musnah dapat dibuat sesuai JRA', function () {
    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => makeRetention('musnah')->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-MUSNAH-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'musnah',
            'alasan' => 'Masa retensi habis',
        ])
        ->assertRedirect(route('admin.disposals.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('archive_disposals', [
        'archive_id' => $archive->id,
        'jenis' => 'musnah',
    ]);
});

test('usulan dinilai kembali wajib menyertakan referensi penilaian', function () {
    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => makeRetention('dinilai_kembali')->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-DK-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'musnah',
            'alasan' => 'Uji dinilai kembali',
        ])
        ->assertSessionHasErrors('referensi_jra');

    $this->assertDatabaseMissing('archive_disposals', ['archive_id' => $archive->id]);
});

test('usulan dinilai kembali dapat dibuat dengan referensi penilaian', function () {
    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => makeRetention('dinilai_kembali')->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-DK-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'serah',
            'alasan' => 'Hasil penilaian kembali: diserahkan',
            'referensi_jra' => 'BA Penilaian Kembali No. 1/2026',
            'lembaga_tujuan' => 'ANRI',
        ])
        ->assertRedirect(route('admin.disposals.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('archive_disposals', [
        'archive_id' => $archive->id,
        'jenis' => 'serah',
        'referensi_jra' => 'BA Penilaian Kembali No. 1/2026',
    ]);
});

test('arsip terjaga tidak dapat diusulkan dimusnahkan', function () {
    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => makeRetention('musnah')->id,
    ]);

    GuardedArchive::create([
        'archive_id' => $archive->id,
        'kategori' => 'kependudukan',
        'nomor_register' => 'GA-USUL-'.Str::random(6),
        'status' => 'identified',
        'unit_pengolah' => $archive->kode_unit,
        'tgl_identifikasi' => now()->toDateString(),
        'created_by' => $this->superAdmin->id,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-GA-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'musnah',
            'alasan' => 'Uji arsip terjaga',
        ])
        ->assertSessionHasErrors('jenis');

    $this->assertDatabaseMissing('archive_disposals', ['archive_id' => $archive->id]);
});

test('usulan tetap menampilkan arsip setelah dimusnahkan', function () {
    $archiveDisposal = makeDisposal();
    $judul = $archiveDisposal->archive->judul_arsip;

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.destroy', $archiveDisposal));

    expect($archiveDisposal->fresh()->archive?->judul_arsip)->toBe($judul);
});

test('arsip yang sedang dipinjam tidak dapat diusulkan penyusutan', function () {
    $archive = makeArchive([
        'tahun' => 2020,
        'status' => 'inactive',
        'retention_schedule_id' => makeRetention('musnah')->id,
    ]);
    ArchiveBorrow::factory()->borrowed()->create(['archive_id' => $archive->id]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.disposals.store'), [
            'nomor_usul' => 'USUL-PINJAM-'.Str::random(6),
            'archive_id' => $archive->id,
            'jenis' => 'musnah',
            'alasan' => 'Uji arsip dipinjam',
        ])
        ->assertSessionHasErrors('archive_id');

    $this->assertDatabaseMissing('archive_disposals', ['archive_id' => $archive->id]);
});
