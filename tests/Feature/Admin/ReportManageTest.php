<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ReportSchedule;
use App\Models\ReportTemplate;
use App\Models\SavedReport;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use OpenSpout\Reader\XLSX\Reader;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

// ==================== GUEST ====================

test('guest redirected to login for reports pages', function () {
    $this->get(route('admin.reports.index'))->assertRedirect(route('login'));
    $this->get(route('admin.reports.generate'))->assertRedirect(route('login'));
    $this->get(route('admin.reports.saved'))->assertRedirect(route('login'));
    $this->get(route('admin.reports.schedules'))->assertRedirect(route('login'));
    $this->get(route('admin.reports.templates'))->assertRedirect(route('login'));
});

// ==================== INDEX ====================

test('reports index page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/reports/index'));
});

test('reports index shows stats', function () {
    SavedReport::factory()->count(3)->create(['user_id' => $this->superAdmin->id, 'downloaded_count' => 0]);
    SavedReport::factory()->create(['user_id' => $this->superAdmin->id, 'downloaded_count' => 5]);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.index'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/reports/index')
        ->where('stats.total_reports', 4)
        ->where('stats.total_downloads', 5)
    );
});

test('reports index accessible by all roles', function () {
    $this->actingAs($this->superAdmin)->get(route('admin.reports.index'))->assertOk();
    $this->actingAs($this->adminArsip)->get(route('admin.reports.index'))->assertOk();
    $this->actingAs($this->pimpinan)->get(route('admin.reports.index'))->assertOk();
    $this->actingAs($this->petugas)->get(route('admin.reports.index'))->assertOk();
});

// ==================== GENERATE ====================

test('generate page displayed', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.generate'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/reports/generate'));
});

// ==================== SAVED REPORTS ====================

test('saved reports page displayed', function () {
    SavedReport::factory()->count(3)->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.saved'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/reports/saved'));
});

test('saved reports only shows current user reports', function () {
    SavedReport::factory()->create(['user_id' => $this->superAdmin->id, 'title' => 'My Report']);
    SavedReport::factory()->create(['user_id' => $this->petugas->id, 'title' => 'Other Report']);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.saved'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/reports/saved')
        ->has('reports.data', 1)
        ->where('reports.data.0.title', 'My Report')
    );
});

test('saved report show page displayed', function () {
    $this->withoutVite();

    $report = SavedReport::factory()->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.saved.show', $report));

    $response->assertOk();
});

test('saved report show denied for other user', function () {
    $report = SavedReport::factory()->create(['user_id' => $this->petugas->id]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.saved.show', $report))
        ->assertForbidden();
});

test('saved report can be destroyed', function () {
    Storage::fake();
    $file = UploadedFile::fake()->create('report.pdf', 100);
    $path = $file->store('reports');
    $report = SavedReport::factory()->create([
        'user_id' => $this->superAdmin->id,
        'file_path' => $path,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.saved.destroy', $report));

    $response->assertSessionHas('success');
    $this->assertModelMissing($report);
    Storage::assertMissing($path);
});

test('saved report destroy denied for other user', function () {
    $report = SavedReport::factory()->create(['user_id' => $this->petugas->id]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.saved.destroy', $report))
        ->assertForbidden();

    $this->assertModelExists($report);
});

test('saved report can be downloaded', function () {
    Storage::fake();
    $file = UploadedFile::fake()->create('report.pdf', 100);
    $path = $file->store('reports');
    $report = SavedReport::factory()->create([
        'user_id' => $this->superAdmin->id,
        'file_path' => $path,
        'filename' => 'laporan.pdf',
        'downloaded_count' => 0,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.saved.download', $report));

    $response->assertOk();
    $response->assertHeader('Content-Disposition', 'attachment; filename=laporan.pdf');
    expect($report->fresh()->downloaded_count)->toBe(1);
});

test('saved report download denied for other user', function () {
    $report = SavedReport::factory()->create(['user_id' => $this->petugas->id]);

    $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.saved.download', $report))
        ->assertForbidden();
});

test('saved report download returns error when file missing', function () {
    Storage::fake();
    $report = SavedReport::factory()->create([
        'user_id' => $this->superAdmin->id,
        'file_path' => 'reports/nonexistent.pdf',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.reports.saved.download', $report));

    $response->assertSessionHas('error');
});

// ==================== TEMPLATES ====================

test('templates page displayed', function () {
    ReportTemplate::factory()->count(2)->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.templates'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/reports/templates'));
});

test('templates scope to current user', function () {
    ReportTemplate::factory()->create(['user_id' => $this->superAdmin->id, 'name' => 'My Template']);
    ReportTemplate::factory()->create(['user_id' => $this->petugas->id, 'name' => 'Other Template']);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.templates'));

    $response->assertInertia(fn (Assert $page) => $page
        ->has('templates', 1)
        ->where('templates.0.name', 'My Template')
    );
});

test('template can be stored', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.templates.store'), [
            'name' => 'My Custom Template',
            'report_type' => 'archives',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('report_templates', [
        'name' => 'My Custom Template',
        'report_type' => 'archives',
        'user_id' => $this->superAdmin->id,
    ]);
});

test('template can be updated', function () {
    $template = ReportTemplate::factory()->create([
        'user_id' => $this->superAdmin->id,
        'name' => 'Old Name',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.templates.update', $template), [
            'name' => 'Updated Name',
            'report_type' => 'digitizations',
        ]);

    $response->assertSessionHas('success');
    expect($template->fresh()->name)->toBe('Updated Name');
    expect($template->fresh()->report_type)->toBe('digitizations');
});

test('template update denied for other user', function () {
    $template = ReportTemplate::factory()->create([
        'user_id' => $this->petugas->id,
        'name' => 'Original',
    ]);

    $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.templates.update', $template), [
            'name' => 'Hacked Name',
            'report_type' => 'archives',
        ])
        ->assertForbidden();

    expect($template->fresh()->name)->toBe('Original');
});

test('template can be destroyed', function () {
    $template = ReportTemplate::factory()->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.templates.destroy', $template));

    $response->assertSessionHas('success');
    $this->assertModelMissing($template);
});

test('template destroy denied for other user', function () {
    $template = ReportTemplate::factory()->create(['user_id' => $this->petugas->id]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.templates.destroy', $template))
        ->assertForbidden();

    $this->assertModelExists($template);
});

test('template store validates required fields', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.templates.store'), []);

    $response->assertSessionHasErrors(['name', 'report_type']);
});

test('template store validates report_type', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.templates.store'), [
            'name' => 'Test',
            'report_type' => 'invalid-type',
        ]);

    $response->assertSessionHasErrors('report_type');
});

// ==================== SCHEDULES ====================

test('schedules page displayed', function () {
    ReportSchedule::factory()->count(2)->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.schedules'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/reports/schedules'));
});

test('schedules scope to current user', function () {
    ReportSchedule::factory()->create(['user_id' => $this->superAdmin->id, 'report_type' => 'archives']);
    ReportSchedule::factory()->create(['user_id' => $this->petugas->id, 'report_type' => 'borrowings']);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.reports.schedules'));

    $response->assertInertia(fn (Assert $page) => $page
        ->has('schedules', 1)
        ->where('schedules.0.report_type', 'archives')
    );
});

test('schedule can be stored', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.store'), [
            'report_type' => 'archives',
            'format' => 'pdf',
            'frequency' => 'daily',
        ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('report_schedules', [
        'report_type' => 'archives',
        'format' => 'pdf',
        'frequency' => 'daily',
        'user_id' => $this->superAdmin->id,
        'is_active' => true,
    ]);
});

test('schedule store calculates next_run_at', function () {
    $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.store'), [
            'report_type' => 'archives',
            'format' => 'excel',
            'frequency' => 'weekly',
        ]);

    $schedule = ReportSchedule::where('user_id', $this->superAdmin->id)->first();
    expect($schedule)->not->toBeNull();
    expect($schedule->next_run_at)->not->toBeNull();
});

test('schedule can be updated', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->superAdmin->id,
        'frequency' => 'daily',
        'format' => 'pdf',
        'report_type' => 'archives',
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.schedules.update', $schedule), [
            'report_type' => 'borrowings',
            'format' => 'excel',
            'frequency' => 'monthly',
        ]);

    $response->assertSessionHas('success');
    expect($schedule->fresh()->report_type)->toBe('borrowings');
    expect($schedule->fresh()->format)->toBe('excel');
    expect($schedule->fresh()->frequency)->toBe('monthly');
});

test('schedule update recalculates next_run_at when frequency changes', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->superAdmin->id,
        'frequency' => 'daily',
        'next_run_at' => now()->addDay(),
    ]);

    $originalNextRun = $schedule->next_run_at->format('Y-m-d');

    $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.schedules.update', $schedule), [
            'report_type' => 'archives',
            'format' => 'pdf',
            'frequency' => 'monthly',
        ]);

    expect($schedule->fresh()->next_run_at->format('Y-m-d'))->not->toBe($originalNextRun);
});

test('schedule update can toggle is_active', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->superAdmin->id,
        'is_active' => false,
        'frequency' => 'daily',
    ]);

    $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.schedules.update', $schedule), [
            'report_type' => 'archives',
            'format' => 'pdf',
            'frequency' => 'daily',
            'is_active' => true,
        ]);

    expect($schedule->fresh()->is_active)->toBeTrue();
});

test('schedule update denied for other user', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->petugas->id,
        'report_type' => 'archives',
    ]);

    $this->actingAs($this->superAdmin)
        ->put(route('admin.reports.schedules.update', $schedule), [
            'report_type' => 'archives',
            'format' => 'pdf',
            'frequency' => 'daily',
        ])
        ->assertForbidden();
});

test('schedule can be toggled', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->superAdmin->id,
        'is_active' => false,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.toggle', $schedule));

    $response->assertSessionHas('success');
    expect($schedule->fresh()->is_active)->toBeTrue();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.toggle', $schedule));

    expect($schedule->fresh()->is_active)->toBeFalse();
});

test('schedule toggle denied for other user', function () {
    $schedule = ReportSchedule::factory()->create([
        'user_id' => $this->petugas->id,
        'is_active' => false,
    ]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.toggle', $schedule))
        ->assertForbidden();
});

test('schedule can be destroyed', function () {
    $schedule = ReportSchedule::factory()->create(['user_id' => $this->superAdmin->id]);

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.schedules.destroy', $schedule));

    $response->assertSessionHas('success');
    $this->assertModelMissing($schedule);
});

test('schedule destroy denied for other user', function () {
    $schedule = ReportSchedule::factory()->create(['user_id' => $this->petugas->id]);

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.reports.schedules.destroy', $schedule))
        ->assertForbidden();

    $this->assertModelExists($schedule);
});

test('schedule store validates required fields', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.store'), []);

    $response->assertSessionHasErrors(['report_type', 'format', 'frequency']);
});

test('schedule store validates format and frequency', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.reports.schedules.store'), [
            'report_type' => 'archives',
            'format' => 'invalid',
            'frequency' => 'invalid',
        ]);

    $response->assertSessionHasErrors(['format', 'frequency']);
});

test('laporan arsip ditolak menyertakan arsip yang sudah dimusnahkan', function () {
    $archive = Archive::factory()->create([
        'nomor_arsip' => 'MUSNAH-REPORT-001',
        'status' => ArchiveStatus::Destroyed,
    ]);
    $archive->delete();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.reports.export-excel'), [
        'type' => 'archives',
        'status' => 'ditolak',
    ]);

    $response->assertOk();

    $reader = new Reader;
    $reader->open($response->getFile()->getPathname());

    $values = [];
    foreach ($reader->getSheetIterator() as $sheet) {
        foreach ($sheet->getRowIterator() as $row) {
            foreach ($row->getCells() as $cell) {
                $values[] = $cell->getValue();
            }
        }

        break;
    }

    $reader->close();

    expect(collect($values)->contains('MUSNAH-REPORT-001'))->toBeTrue();
});
