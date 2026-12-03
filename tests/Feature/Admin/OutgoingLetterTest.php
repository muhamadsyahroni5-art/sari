<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\OutgoingLetter;
use App\Models\RetentionSchedule;
use App\Models\Unit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

function makeOutgoingLetter(array $overrides = []): OutgoingLetter
{
    return OutgoingLetter::create(array_merge([
        'tanggal_surat' => now(),
        'perihal' => 'Surat Test Perihal',
        'tujuan' => 'Kementerian Dalam Negeri',
        'isi_surat' => 'Isi surat untuk testing lengkap.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
        'status' => 'draft',
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

// ==================== GUEST ====================

test('guest redirected for outgoing-letters index', function () {
    $this->get(route('admin.outgoing-letters.index'))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters create', function () {
    $this->get(route('admin.outgoing-letters.create'))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters store', function () {
    $this->post(route('admin.outgoing-letters.store'))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters show', function () {
    $letter = makeOutgoingLetter();

    $this->get(route('admin.outgoing-letters.show', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters edit', function () {
    $letter = makeOutgoingLetter();

    $this->get(route('admin.outgoing-letters.edit', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters update', function () {
    $letter = makeOutgoingLetter();

    $this->put(route('admin.outgoing-letters.update', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters destroy', function () {
    $letter = makeOutgoingLetter();

    $this->delete(route('admin.outgoing-letters.destroy', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters review', function () {
    $letter = makeOutgoingLetter();

    $this->post(route('admin.outgoing-letters.review', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters approve', function () {
    $letter = makeOutgoingLetter();

    $this->post(route('admin.outgoing-letters.approve', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters sign', function () {
    $letter = makeOutgoingLetter();

    $this->post(route('admin.outgoing-letters.sign', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters send', function () {
    $letter = makeOutgoingLetter();

    $this->post(route('admin.outgoing-letters.send', $letter))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters export pdf', function () {
    $this->get(route('admin.outgoing-letters.export.pdf'))->assertRedirect(route('login'));
});

test('guest redirected for outgoing-letters export excel', function () {
    $this->get(route('admin.outgoing-letters.export.excel'))->assertRedirect(route('login'));
});

// ==================== AUTHORIZATION CAN ====================

test('petugas can view outgoing-letters index', function () {
    $this->actingAs($this->petugas)
        ->get(route('admin.outgoing-letters.index'))
        ->assertOk();
});

test('petugas can create outgoing-letters', function () {
    $this->actingAs($this->petugas)
        ->get(route('admin.outgoing-letters.create'))
        ->assertOk();
});

test('petugas can store outgoing-letters', function () {
    $response = $this->actingAs($this->petugas)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Surat Dari Petugas',
        'tujuan' => 'Dinas Pendidikan',
        'isi_surat' => 'Isi surat dari petugas untuk testing.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'perihal' => 'Surat Dari Petugas',
        'status' => 'sent',
        'nomor_surat' => 'SK/'.now()->format('Y').'/0001',
    ]);
});

test('petugas can edit outgoing-letters', function () {
    $letter = makeOutgoingLetter();

    $this->actingAs($this->petugas)
        ->get(route('admin.outgoing-letters.edit', $letter))
        ->assertOk();
});

test('petugas can update outgoing-letters', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->petugas)->put(route('admin.outgoing-letters.update', $letter), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Diupdate Oleh Petugas',
        'tujuan' => 'Tujuan Update',
        'isi_surat' => 'Isi surat update oleh petugas.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');
    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'perihal' => 'Diupdate Oleh Petugas',
    ]);
});

// ==================== AUTHORIZATION CANNOT ====================

test('petugas cannot delete outgoing-letters', function () {
    $letter = makeOutgoingLetter();

    $this->actingAs($this->petugas)
        ->delete(route('admin.outgoing-letters.destroy', $letter))
        ->assertForbidden();
});

test('petugas cannot review outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'draft']);

    $this->actingAs($this->petugas)
        ->post(route('admin.outgoing-letters.review', $letter))
        ->assertForbidden();
});

test('petugas cannot approve outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'review']);

    $this->actingAs($this->petugas)
        ->post(route('admin.outgoing-letters.approve', $letter))
        ->assertForbidden();
});

test('petugas cannot sign outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'approval']);

    $this->actingAs($this->petugas)
        ->post(route('admin.outgoing-letters.sign', $letter))
        ->assertForbidden();
});

test('petugas cannot send outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'signed']);

    $this->actingAs($this->petugas)
        ->post(route('admin.outgoing-letters.send', $letter))
        ->assertForbidden();
});

test('pimpinan cannot review outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'draft']);

    $this->actingAs($this->pimpinan)
        ->post(route('admin.outgoing-letters.review', $letter))
        ->assertForbidden();
});

test('pimpinan cannot delete outgoing-letter', function () {
    $letter = makeOutgoingLetter();

    $this->actingAs($this->pimpinan)
        ->delete(route('admin.outgoing-letters.destroy', $letter))
        ->assertForbidden();
});

test('pimpinan cannot send outgoing-letter', function () {
    $letter = makeOutgoingLetter(['status' => 'signed']);

    $this->actingAs($this->pimpinan)
        ->post(route('admin.outgoing-letters.send', $letter))
        ->assertForbidden();
});

// ==================== INDEX ====================

test('outgoing-letters index page displayed', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/index'));
});

test('outgoing-letters index page displayed by admin arsip', function () {
    $response = $this->actingAs($this->adminArsip)
        ->get(route('admin.outgoing-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/index'));
});

test('outgoing-letters index page displayed by pimpinan', function () {
    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.outgoing-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/index'));
});

test('outgoing-letters index filters by search', function () {
    makeOutgoingLetter(['perihal' => 'Pencarian Khusus']);
    makeOutgoingLetter(['perihal' => 'Lainnya']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index', ['search' => 'Pencarian']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/index'));
});

test('outgoing-letters index filters by status', function () {
    makeOutgoingLetter(['status' => 'draft']);
    makeOutgoingLetter(['status' => 'sent']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index', ['status' => 'draft']));

    $response->assertOk();
});

test('outgoing-letters index filters by date range', function () {
    makeOutgoingLetter(['tanggal_surat' => '2026-01-15']);
    makeOutgoingLetter(['tanggal_surat' => '2026-06-01']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index', [
            'dari_tanggal' => '2026-01-01',
            'sampai_tanggal' => '2026-02-01',
        ]));

    $response->assertOk();
});

test('outgoing-letters index filters by unit', function () {
    makeOutgoingLetter(['kode_unit_pengirim' => 'UK-001']);
    makeOutgoingLetter(['kode_unit_pengirim' => 'UK-002']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index', ['kode_unit_pengirim' => 'UK-002']));

    $response->assertOk();
});

test('outgoing-letters index has stats', function () {
    makeOutgoingLetter(['status' => 'draft']);
    makeOutgoingLetter(['status' => 'sent']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->has('stats'));
});

test('outgoing-letters index has units list', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->has('units'));
});

// ==================== CREATE ====================

test('outgoing-letters create form accessible', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/create')
        ->has('classifications')
        ->has('units')
    );
});

// ==================== STORE ====================

test('outgoing-letter can be stored', function () {
    $classification = ArchiveClassification::where('is_active', true)->first();
    $unit = Unit::where('status', 'aktif')->first();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Perihal Surat Keluar Test',
        'tujuan' => 'Dinas Pendidikan Provinsi',
        'isi_surat' => 'Isi surat untuk keperluan testing yang cukup panjang.',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit_pengirim' => $unit->kode_unit,
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'perihal' => 'Perihal Surat Keluar Test',
        'tujuan' => 'Dinas Pendidikan Provinsi',
    ]);
});

test('outgoing-letter can be stored and archived directly', function () {
    RetentionSchedule::where('kode_klasifikasi', 'BA')->update(['is_active' => false]);
    $schedule = RetentionSchedule::factory()->create([
        'classification_id' => ArchiveClassification::where('kode_klasifikasi', 'BA')->value('id'),
        'kode_klasifikasi' => 'BA',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Perihal Langsung Arsip Keluar',
        'tujuan' => 'Dinas Pendidikan Provinsi',
        'isi_surat' => 'Isi surat untuk keperluan testing yang cukup panjang.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
        'langsung_arsip' => 1,
    ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');

    $letter = OutgoingLetter::where('perihal', 'Perihal Langsung Arsip Keluar')->firstOrFail();
    expect($letter->archive_id)->not->toBeNull();
    expect($letter->status->value)->toBe('archived');

    $archive = Archive::findOrFail($letter->archive_id);
    expect($archive->retention_schedule_id)->toBe($schedule->id);
    expect($archive->judul_arsip)->toBe('Perihal Langsung Arsip Keluar');
    expect($archive->berkas_id)->not->toBeNull();
});

test('outgoing-letter store validates required fields', function () {
    $response = $this->actingAs($this->superAdmin)
        ->post(route('admin.outgoing-letters.store'), []);

    $response->assertSessionHasErrors(['tanggal_surat', 'tujuan', 'isi_surat', 'kode_klasifikasi']);
});

test('outgoing-letter store validates jenis_naskah value', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Test',
        'tujuan' => 'Test',
        'isi_surat' => 'Test isi surat.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'invalid_type',
    ]);

    $response->assertSessionHasErrors('jenis_naskah');
});

test('outgoing-letter store validates tingkat_keamanan value', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Test',
        'tujuan' => 'Test',
        'isi_surat' => 'Test isi surat.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'invalid_security',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertSessionHasErrors('tingkat_keamanan');
});

test('outgoing-letter store validates sifat value', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Test',
        'tujuan' => 'Test',
        'isi_surat' => 'Test isi surat.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'invalid',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertSessionHasErrors('sifat');
});

test('outgoing-letter store validates kode_klasifikasi exists', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Test',
        'tujuan' => 'Test',
        'isi_surat' => 'Test isi surat.',
        'kode_klasifikasi' => 'NONEXISTENT',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertSessionHasErrors('kode_klasifikasi');
});

test('outgoing-letter store validates kode_unit_pengirim exists', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Test',
        'tujuan' => 'Test',
        'isi_surat' => 'Test isi surat.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'INVALID-UNIT',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertSessionHasErrors('kode_unit_pengirim');
});

test('outgoing-letter store auto-generates nomor_agenda', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'tujuan' => 'Test Agenda',
        'isi_surat' => 'Isi surat untuk test agenda.',
        'kode_klasifikasi' => 'BA',
    ])->assertSessionHas('success');

    $letter = OutgoingLetter::where('tujuan', 'Test Agenda')->first();

    expect($letter->nomor_agenda)->toMatch('/^SK\/\d{4}\/\d{3}$/');
    expect($letter->nomor_agenda)->toContain(now()->format('Y'));
});

test('outgoing-letter stored file name follows nomor_agenda pattern', function () {
    Storage::fake('local');

    $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'tujuan' => 'Kementerian File',
        'isi_surat' => 'Isi surat untuk file name test.',
        'kode_klasifikasi' => 'BA',
        'files' => [UploadedFile::fake()->create('draft.pdf', 100)],
    ])->assertSessionHas('success');

    $letter = OutgoingLetter::where('tujuan', 'Kementerian File')->first();
    $nomor = preg_replace('/^SK\/\d{4}\//', '', $letter->nomor_agenda);
    $expected = 'outgoing-letters/'.$letter->id.'/'.now()->format('Y').'-B-'.$nomor.'.pdf';

    $file = $letter->files()->first();
    expect($file->file_path)->toBe($expected);
    expect($file->nama_file)->toBe(now()->format('Y').'-B-'.$nomor.'.pdf');
});

test('outgoing-letter store applies default perihal from isi surat', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'tujuan' => 'Test Default Perihal',
        'isi_surat' => 'Ringkasan isi surat untuk perihal default.',
        'kode_klasifikasi' => 'BA',
    ])->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'tujuan' => 'Test Default Perihal',
        'perihal' => 'Ringkasan isi surat untuk perihal default.',
    ]);
});

test('outgoing-letter store applies default classification fields', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'tujuan' => 'Test Default Fields',
        'isi_surat' => 'Isi surat default fields.',
        'kode_klasifikasi' => 'BA',
    ])->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'tujuan' => 'Test Default Fields',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);
});

test('outgoing-letter stored with legacy form fields', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'tujuan' => 'Legacy Tujuan',
        'isi_surat' => 'Isi surat legacy.',
        'kode_klasifikasi' => 'BA',
        'nomor_surat' => 'SK/2026/0001',
        'keterangan' => 'Keterangan dari form lama.',
    ])->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'tujuan' => 'Legacy Tujuan',
        'nomor_surat' => 'SK/2026/0001',
        'keterangan' => 'Keterangan dari form lama.',
    ]);
});

test('outgoing-letter create page provides next nomor_agenda', function () {
    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.create'));

    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/create')
        ->where('nomor_agenda', OutgoingLetter::previewAgendaNumber())
    );
});

// ==================== SHOW ====================

test('outgoing-letter show page displayed', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.show', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/show'));
});

test('outgoing-letter show page loaded with relations', function () {
    $letter = makeOutgoingLetter();
    $letter->load('classification', 'unitPengirim', 'creator');

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.show', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->has('letter'));
});

// ==================== EDIT ====================

test('outgoing-letter edit page displayed', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.edit', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/outgoing-letters/edit')
        ->has('letter')
        ->has('classifications')
        ->has('units')
    );
});

// ==================== UPDATE ====================

test('outgoing-letter can be updated', function () {
    $letter = makeOutgoingLetter();
    $classification = ArchiveClassification::where('is_active', true)->first();
    $unit = Unit::where('status', 'aktif')->first();

    $response = $this->actingAs($this->superAdmin)->from(route('admin.outgoing-letters.edit', $letter))
        ->put(route('admin.outgoing-letters.update', $letter), [
            'tanggal_surat' => now()->format('Y-m-d'),
            'perihal' => 'Perihal Diperbarui',
            'tujuan' => 'Tujuan Diperbarui',
            'isi_surat' => 'Isi surat yang sudah diperbarui.',
            'kode_klasifikasi' => $classification->kode_klasifikasi,
            'kode_unit_pengirim' => $unit->kode_unit,
            'tingkat_keamanan' => 'terbatas',
            'sifat' => 'segera',
            'jenis_naskah' => 'edaran',
        ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'perihal' => 'Perihal Diperbarui',
        'tujuan' => 'Tujuan Diperbarui',
    ]);
});

test('outgoing-letter update validates required fields', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->put(route('admin.outgoing-letters.update', $letter), []);

    $response->assertSessionHasErrors(['tanggal_surat', 'tujuan', 'isi_surat', 'kode_klasifikasi']);
});

test('outgoing-letter update via post method', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.update', $letter), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Update Via POST',
        'tujuan' => 'Tujuan POST',
        'isi_surat' => 'Isi surat update via post.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
    ]);

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');
});

// ==================== DESTROY ====================

test('outgoing-letter can be deleted', function () {
    $letter = makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->delete(route('admin.outgoing-letters.destroy', $letter));

    $response->assertRedirect(route('admin.outgoing-letters.index'));
    $response->assertSessionHas('success');

    expect(OutgoingLetter::find($letter->id))->toBeNull();
});

test('outgoing-letter soft delete is used', function () {
    $letter = makeOutgoingLetter();

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.outgoing-letters.destroy', $letter));

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
    ]);
    expect(OutgoingLetter::find($letter->id))->toBeNull();
    expect(OutgoingLetter::withTrashed()->find($letter->id))->not->toBeNull();
});

test('outgoing-letter cannot be viewed after deletion', function () {
    $letter = makeOutgoingLetter();

    $this->actingAs($this->superAdmin)
        ->delete(route('admin.outgoing-letters.destroy', $letter));

    $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.show', $letter))
        ->assertNotFound();
});

// ==================== REVIEW ====================

test('outgoing-letter can be sent to review', function () {
    $letter = makeOutgoingLetter(['status' => 'draft']);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.outgoing-letters.show', $letter))
        ->post(route('admin.outgoing-letters.review', $letter));

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'status' => 'review',
        'reviewed_by' => $this->superAdmin->id,
    ]);
});

test('outgoing-letter review can be done by admin arsip', function () {
    $letter = makeOutgoingLetter(['status' => 'draft']);

    $this->actingAs($this->adminArsip)
        ->post(route('admin.outgoing-letters.review', $letter))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'reviewed_by' => $this->adminArsip->id,
    ]);
});

// ==================== APPROVE ====================

test('outgoing-letter can be approved', function () {
    $letter = makeOutgoingLetter(['status' => 'review']);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.outgoing-letters.show', $letter))
        ->post(route('admin.outgoing-letters.approve', $letter));

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'status' => 'approval',
        'approved_by' => $this->superAdmin->id,
    ]);
    $this->assertNotNull($letter->fresh()->approved_at);
});

test('outgoing-letter approve by pimpinan', function () {
    $letter = makeOutgoingLetter(['status' => 'review']);

    $this->actingAs($this->pimpinan)
        ->post(route('admin.outgoing-letters.approve', $letter))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'approved_by' => $this->pimpinan->id,
    ]);
});

test('outgoing-letter cannot be approved by admin arsip', function () {
    $letter = makeOutgoingLetter(['status' => 'review']);

    $this->actingAs($this->adminArsip)
        ->post(route('admin.outgoing-letters.approve', $letter))
        ->assertForbidden();
});

// ==================== SIGN ====================

test('outgoing-letter can be signed', function () {
    $letter = makeOutgoingLetter(['status' => 'approval']);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.outgoing-letters.show', $letter))
        ->post(route('admin.outgoing-letters.sign', $letter));

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'status' => 'signed',
        'signed_by' => $this->superAdmin->id,
    ]);
    $this->assertNotNull($letter->fresh()->signed_at);
    $this->assertNotNull($letter->fresh()->nomor_surat);
});

test('outgoing-letter sign by pimpinan', function () {
    $letter = makeOutgoingLetter(['status' => 'approval']);

    $this->actingAs($this->pimpinan)
        ->post(route('admin.outgoing-letters.sign', $letter))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'signed_by' => $this->pimpinan->id,
    ]);
});

test('outgoing-letter cannot be signed by admin arsip', function () {
    $letter = makeOutgoingLetter(['status' => 'approval']);

    $this->actingAs($this->adminArsip)
        ->post(route('admin.outgoing-letters.sign', $letter))
        ->assertForbidden();
});

test('outgoing-letter sign generates nomor_surat format', function () {
    $letter = makeOutgoingLetter(['status' => 'approval']);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.outgoing-letters.sign', $letter));

    $nomorSurat = $letter->fresh()->nomor_surat;
    expect($nomorSurat)->toMatch('/^SK\/\d{4}\//');
});

test('outgoing-letter sign keeps manually entered nomor_surat', function () {
    $letter = makeOutgoingLetter(['status' => 'approval', 'nomor_surat' => 'SK/2026/1234']);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.outgoing-letters.sign', $letter));

    expect($letter->fresh()->nomor_surat)->toBe('SK/2026/1234');
});

// ==================== SEND ====================

test('outgoing-letter can be sent', function () {
    $letter = makeOutgoingLetter(['status' => 'signed']);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.outgoing-letters.show', $letter))
        ->post(route('admin.outgoing-letters.send', $letter));

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('outgoing_letters', [
        'id' => $letter->id,
        'status' => 'sent',
    ]);
    $this->assertNotNull($letter->fresh()->sent_at);
});

test('outgoing-letter cannot be sent by admin arsip', function () {
    $letter = makeOutgoingLetter(['status' => 'signed']);

    $this->actingAs($this->adminArsip)
        ->post(route('admin.outgoing-letters.send', $letter))
        ->assertForbidden();
});

// ==================== FULL WORKFLOW ====================

test('outgoing-letter is sent directly after store, skipping review workflow', function () {
    $classification = ArchiveClassification::where('is_active', true)->first();
    $unit = Unit::where('status', 'aktif')->first();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Workflow Test Surat',
        'tujuan' => 'Badan Kepegawaian',
        'isi_surat' => 'Isi surat workflow test yang cukup panjang untuk keperluan testing.',
        'kode_klasifikasi' => $classification->kode_klasifikasi,
        'kode_unit_pengirim' => $unit->kode_unit,
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'jenis_naskah' => 'surat',
        'tembusan' => 'Kepala Dinas, Sekretaris',
    ]);

    $response->assertSessionHas('success');
    $letter = OutgoingLetter::where('perihal', 'Workflow Test Surat')->first();
    expect($letter->status->value)->toBe('sent');
    expect($letter->sent_at)->not->toBeNull();
    expect($letter->nomor_surat)->not->toBeNull();
});

// ==================== EXPORT PDF ====================

test('outgoing letter can be archived with retention schedule', function () {
    $classification = ArchiveClassification::where('kode_klasifikasi', 'BA')->first();
    $schedule = RetentionSchedule::factory()->create([
        'classification_id' => $classification->id,
        'kode_klasifikasi' => 'BA',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'is_active' => true,
    ]);
    $letter = makeOutgoingLetter([
        'tanggal_surat' => now()->subYears(3),
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'status' => 'sent',
    ]);

    $response = $this->actingAs($this->petugas)
        ->from(route('admin.outgoing-letters.show', $letter))
        ->post(route('admin.outgoing-letters.archive', $letter), [
            'retention_schedule_id' => $schedule->id,
        ]);

    $response->assertRedirect(route('admin.outgoing-letters.show', $letter));

    $letter->refresh();
    expect($letter->archive_id)->not->toBeNull();
    expect($letter->status->value)->toBe('archived');

    $archive = Archive::find($letter->archive_id);
    expect($archive->judul_arsip)->toBe('Surat Test Perihal');
    expect($archive->kode_unit)->toBe('UK-001');
    expect($archive->retention_schedule_id)->toBe($schedule->id);
    expect($archive->status)->toBe(ArchiveStatus::Inactive);
});

test('outgoing letter cannot be archived by pimpinan', function () {
    $letter = makeOutgoingLetter(['status' => 'sent']);

    $this->actingAs($this->pimpinan)
        ->post(route('admin.outgoing-letters.archive', $letter))
        ->assertForbidden();
});

test('outgoing-letters export pdf returns pdf', function () {
    makeOutgoingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.export.pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('outgoing-letters export pdf filtered by date range', function () {
    makeOutgoingLetter(['tanggal_surat' => '2026-01-15']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.export.pdf', [
            'dari_tanggal' => '2026-01-01',
            'sampai_tanggal' => '2026-01-31',
        ]));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('outgoing-letters export pdf by pimpinan', function () {
    makeOutgoingLetter();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.outgoing-letters.export.pdf'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

// ==================== WITH OPTIONAL FIELDS ====================

test('outgoing-letter stored with all optional fields', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.outgoing-letters.store'), [
        'tanggal_surat' => now()->format('Y-m-d'),
        'perihal' => 'Surat Dengan Semua Field',
        'tujuan' => 'Dinas Kesehatan',
        'isi_surat' => 'Isi surat untuk testing dengan semua field optional terisi.',
        'kode_klasifikasi' => 'BA',
        'kode_unit_pengirim' => 'UK-001',
        'tingkat_keamanan' => 'rahasia',
        'sifat' => 'sangat_segera',
        'jenis_naskah' => 'keputusan',
        'tembusan' => 'Kepala Dinas, Wakil Kepala',
        'lampiran' => '3 lembar',
        'catatan' => 'Catatan testing untuk surat ini.',
    ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('outgoing_letters', [
        'tembusan' => 'Kepala Dinas, Wakil Kepala',
        'lampiran' => '3 lembar',
        'catatan' => 'Catatan testing untuk surat ini.',
        'tingkat_keamanan' => 'rahasia',
        'sifat' => 'sangat_segera',
        'jenis_naskah' => 'keputusan',
    ]);
});

// ==================== FILE LAMPIRAN ====================

test('outgoing letter file upload stores attachment', function () {
    Storage::fake('local');

    $letter = makeOutgoingLetter();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.outgoing-letters.files.store', $letter), [
            'file' => UploadedFile::fake()->create('lampiran.pdf', 100),
        ])
        ->assertSessionHas('success');

    $file = $letter->files()->first();
    expect($file)->not->toBeNull();
    expect($file->original_name)->toBe('lampiran.pdf');
    Storage::disk('local')->assertExists($file->file_path);
});

test('outgoing letter file download returns attachment', function () {
    Storage::fake('local');

    $letter = makeOutgoingLetter();
    $file = $letter->files()->create([
        'nama_file' => 'lampiran.pdf',
        'file_path' => 'outgoing-letters/'.$letter->id.'/lampiran.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'lampiran.pdf',
        'uploaded_by' => $this->superAdmin->id,
    ]);
    Storage::disk('local')->put($file->file_path, 'dummy');

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.files.download', [$letter, $file]));

    $response->assertOk();
    $response->assertHeader('Content-Disposition', 'attachment; filename=lampiran.pdf');
});

test('outgoing letter file preview streams inline', function () {
    Storage::fake('local');

    $letter = makeOutgoingLetter();
    $file = $letter->files()->create([
        'nama_file' => 'lampiran.pdf',
        'file_path' => 'outgoing-letters/'.$letter->id.'/lampiran.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'lampiran.pdf',
        'uploaded_by' => $this->superAdmin->id,
    ]);
    Storage::disk('local')->put($file->file_path, 'dummy');

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.outgoing-letters.files.preview', [$letter, $file]));

    $response->assertOk();
    $response->assertHeader('Content-Disposition', 'inline; filename=lampiran.pdf');
});
