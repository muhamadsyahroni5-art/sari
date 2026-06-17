<?php

use App\Enums\BorrowStatus;
use App\Models\ActivityLog;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\SecurityLevel;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

function makeBorrowArchive(): Archive
{
    $securityLevel = SecurityLevel::first();

    return Archive::create([
        'nomor_arsip' => 'BORROW-TEST-'.Str::random(6),
        'kode_klasifikasi' => '610',
        'judul_arsip' => 'Arsip Test Peminjaman',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'status' => 'active',
        'security_level_id' => $securityLevel->id,
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ]);
}

function makeBorrow(?User $peminjam = null): ArchiveBorrow
{
    $archive = makeBorrowArchive();

    return ArchiveBorrow::create([
        'archive_id' => $archive->id,
        'peminjam_id' => $peminjam?->id ?? User::where('email', 'superadmin@siadi.test')->first()->id,
        'status' => BorrowStatus::Requested,
        'alasan_peminjaman' => 'Test alasan peminjaman',
        'batas_waktu' => now()->addWeek()->format('Y-m-d'),
    ]);
}

// ==================== INDEX ====================

test('borrows index page displayed for authorized user', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.borrows.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/borrows/index'));
});

test('borrows index page filters by status', function () {
    makeBorrow($this->petugas);
    makeBorrow($this->petugas);
    ArchiveBorrow::first()->update(['status' => BorrowStatus::Returned]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.borrows.index', ['status' => 'returned']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/borrows/index')
        ->has('borrows.data', 1)
    );
});

test('borrows index page searches by archive title', function () {
    makeBorrow($this->petugas);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.borrows.index', ['search' => 'Arsip Test Peminjaman']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/borrows/index')
        ->has('borrows.data', 1)
    );
});

test('borrows index page displays overdue indicator', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subMonth(),
        'batas_waktu' => now()->subWeek(),
    ]);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.borrows.index'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/borrows/index')
        ->where('borrows.data.0.is_overdue', true)
        ->where('borrows.data.0.status', 'borrowed')
    );
});

// ==================== CREATE ====================

test('borrows create page displayed for petugas', function () {
    $response = $this->actingAs($this->petugas)->get(route('admin.borrows.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/borrows/create'));
});

test('borrows create page shows active archives only', function () {
    makeBorrowArchive();

    $response = $this->actingAs($this->petugas)->get(route('admin.borrows.create'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/borrows/create')
        ->has('archives')
    );
});

// ==================== STORE ====================

test('petugas can request a borrow', function () {
    $archive = makeBorrowArchive();

    $response = $this->actingAs($this->petugas)->post(route('admin.borrows.store'), [
        'archive_id' => $archive->id,
        'alasan_peminjaman' => 'Membutuhkan arsip untuk riset',
        'tanggal_pinjam' => now()->format('Y-m-d'),
        'batas_waktu' => now()->addDays(14)->format('Y-m-d'),
        'nama_peminjam' => 'Ahmad Rizki',
        'unit_peminjam' => 'Badan Pusat Statistik',
    ]);

    $response->assertRedirect(route('admin.borrows.index'));
    $response->assertSessionHas('success');

    expect(ArchiveBorrow::count())->toBe(1);
    expect(ArchiveBorrow::first()->status->value)->toBe('requested');
    expect(ArchiveBorrow::first()->peminjam_id)->toBe($this->petugas->id);
    expect(ArchiveBorrow::first()->nama_peminjam)->toBe('Ahmad Rizki');
    expect(ArchiveBorrow::first()->unit_peminjam)->toBe('Badan Pusat Statistik');
});

test('borrow request validates required fields', function () {
    $response = $this->actingAs($this->petugas)->post(route('admin.borrows.store'), []);

    $response->assertSessionHasErrors(['archive_id', 'alasan_peminjaman', 'tanggal_pinjam', 'batas_waktu', 'nama_peminjam', 'unit_peminjam']);
});

test('borrow request validates batas_waktu must be after today', function () {
    $archive = makeBorrowArchive();

    $response = $this->actingAs($this->petugas)->post(route('admin.borrows.store'), [
        'archive_id' => $archive->id,
        'alasan_peminjaman' => 'Test',
        'tanggal_pinjam' => now()->format('Y-m-d'),
        'batas_waktu' => now()->subDay()->format('Y-m-d'),
        'nama_peminjam' => 'Test',
        'unit_peminjam' => 'Test',
    ]);

    $response->assertSessionHasErrors(['batas_waktu']);
});

test('borrow request logs activity', function () {
    $archive = makeBorrowArchive();

    $this->actingAs($this->petugas)->post(route('admin.borrows.store'), [
        'archive_id' => $archive->id,
        'alasan_peminjaman' => 'Test activity log',
        'tanggal_pinjam' => now()->format('Y-m-d'),
        'batas_waktu' => now()->addDays(7)->format('Y-m-d'),
        'nama_peminjam' => 'Test',
        'unit_peminjam' => 'Test',
    ]);

    expect(ActivityLog::where('module', 'borrows')->where('action', 'request')->count())->toBe(1);
});

// ==================== SHOW ====================

test('borrows show page displayed', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->superAdmin)->get(route('admin.borrows.show', $borrow));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/borrows/show'));
});

// ==================== APPROVE ====================

test('super admin can approve a borrow request', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update(['bukti_peminjaman' => 'borrows/test.pdf']);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.approve', $borrow), [
        'catatan_persetujuan' => 'Disetujui, silakan pinjam',
    ]);

    $response->assertSessionHas('success');
    $borrow->refresh();

    expect($borrow->status->value)->toBe('approved');
    expect($borrow->disetujui_by)->toBe($this->superAdmin->id);
    expect($borrow->tanggal_pinjam)->toBeNull();
    expect($borrow->catatan_persetujuan)->toBe('Disetujui, silakan pinjam');
});

test('super admin can take (ambil) an approved archive', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Approved,
        'disetujui_by' => $this->superAdmin->id,
        'catatan_persetujuan' => 'Disetujui',
    ]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.take', $borrow));

    $response->assertSessionHas('success');
    $borrow->refresh();

    expect($borrow->status->value)->toBe('borrowed');
    expect($borrow->tanggal_pinjam)->not->toBeNull();
});

test('cannot approve already approved borrow', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Approved,
        'disetujui_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.approve', $borrow));

    $response->assertForbidden();
});

// ==================== REJECT ====================

test('super admin can reject a borrow request', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.reject', $borrow), [
        'catatan_persetujuan' => 'Arsip sedang dalam perawatan',
    ]);

    $response->assertSessionHas('success');
    $borrow->refresh();

    expect($borrow->status->value)->toBe('needs_revision');
    expect($borrow->catatan_persetujuan)->toBe('Arsip sedang dalam perawatan');
});

// ==================== RETURN ====================

test('super admin can return a borrowed archive', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subDays(7),
    ]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.return', $borrow));

    $response->assertSessionHas('success');
    $borrow->refresh();

    expect($borrow->status->value)->toBe('returned');
    expect($borrow->tanggal_kembali)->not->toBeNull();
});

test('cannot return non-borrowed archive', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.borrows.return', $borrow));

    $response->assertForbidden();
});

// ==================== EDIT / UPDATE ====================

test('peminjam can edit their own pending borrow', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->petugas)->get(route('admin.borrows.edit', $borrow));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/borrows/edit'));
});

test('peminjam can update their own pending borrow', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->petugas)->put(route('admin.borrows.update', $borrow), [
        'alasan_peminjaman' => 'Alasan baru',
    ]);

    $response->assertRedirect(route('admin.borrows.index'));
    $response->assertSessionHas('success');
    expect($borrow->fresh()->alasan_peminjaman)->toBe('Alasan baru');
});

test('cannot edit approved borrow', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now(),
    ]);

    $response = $this->actingAs($this->petugas)->get(route('admin.borrows.edit', $borrow));

    $response->assertForbidden();
});

// ==================== DESTROY ====================

test('peminjam can cancel their own pending borrow', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->petugas)->delete(route('admin.borrows.destroy', $borrow));

    $response->assertRedirect(route('admin.borrows.index'));
    $response->assertSessionHas('success');
    expect(ArchiveBorrow::find($borrow->id))->toBeNull();
});

test('cannot cancel approved or borrowed borrow', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Approved,
        'disetujui_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->petugas)->delete(route('admin.borrows.destroy', $borrow));

    $response->assertForbidden();

    $borrow2 = makeBorrow($this->petugas);
    $borrow2->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now(),
    ]);

    $response2 = $this->actingAs($this->petugas)->delete(route('admin.borrows.destroy', $borrow2));

    $response2->assertForbidden();
});

// ==================== AUTHORIZATION ====================

test('guest cannot access borrows', function () {
    $this->get(route('admin.borrows.index'))->assertRedirect('/login');
    $this->get(route('admin.borrows.create'))->assertRedirect('/login');
});

test('petugas cannot approve borrows', function () {
    $borrow = makeBorrow($this->petugas);

    $response = $this->actingAs($this->petugas)->post(route('admin.borrows.approve', $borrow));

    $response->assertForbidden();
});

test('pimpinan can approve borrows', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update(['bukti_peminjaman' => 'borrows/test.pdf']);

    $response = $this->actingAs($this->pimpinan)->post(route('admin.borrows.approve', $borrow));

    $response->assertSessionHas('success');
});

// ==================== HISTORY ====================

test('borrow creates history on request', function () {
    $archive = makeBorrowArchive();

    $this->actingAs($this->petugas)->post(route('admin.borrows.store'), [
        'archive_id' => $archive->id,
        'alasan_peminjaman' => 'Test history',
        'tanggal_pinjam' => now()->format('Y-m-d'),
        'batas_waktu' => now()->addDays(7)->format('Y-m-d'),
        'nama_peminjam' => 'Test',
        'unit_peminjam' => 'Test',
    ]);

    $borrow = ArchiveBorrow::first();
    expect($borrow->histories()->count())->toBe(1);
    expect($borrow->histories()->first()->keterangan)->toBe('Permintaan peminjaman diajukan');
});

test('borrow creates history on approve', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update(['bukti_peminjaman' => 'borrows/test.pdf']);

    $this->actingAs($this->superAdmin)->post(route('admin.borrows.approve', $borrow));

    expect($borrow->histories()->count())->toBe(1);
});

test('borrow creates history on return', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subDays(7),
    ]);

    $this->actingAs($this->superAdmin)->post(route('admin.borrows.return', $borrow));

    expect($borrow->histories()->count())->toBe(1);
});

// ==================== OVERDUE ====================

test('overdue scope returns overdue borrows', function () {
    $overdue = makeBorrow($this->petugas);
    $overdue->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subMonth(),
        'batas_waktu' => now()->subWeek(),
    ]);

    $normal = makeBorrow($this->petugas);
    $normal->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subDays(2),
        'batas_waktu' => now()->addWeek(),
    ]);

    $overdueBorrows = ArchiveBorrow::overdue()->get();

    expect($overdueBorrows->count())->toBe(1);
    expect($overdueBorrows->first()->id)->toBe($overdue->id);
});

test('isOverdue returns correct boolean', function () {
    $borrow = makeBorrow($this->petugas);
    $borrow->update([
        'status' => BorrowStatus::Borrowed,
        'disetujui_by' => $this->superAdmin->id,
        'tanggal_pinjam' => now()->subMonth(),
        'batas_waktu' => now()->subWeek(),
    ]);

    expect($borrow->isOverdue())->toBeTrue();

    $borrow->update(['batas_waktu' => now()->addWeek()]);
    expect($borrow->fresh()->isOverdue())->toBeFalse();
});
