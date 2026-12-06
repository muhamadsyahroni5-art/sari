<?php

use App\Enums\ArchiveStatus;
use App\Enums\LetterStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\IncomingLetter;
use App\Models\RetentionSchedule;
use App\Models\Unit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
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

function makeIncomingLetter(array $overrides = []): IncomingLetter
{
    return IncomingLetter::create(array_merge([
        'nomor_surat' => 'TEST/SURAT/'.Str::random(6),
        'tanggal_surat' => now()->subDays(rand(1, 30)),
        'tanggal_diterima' => now()->subDays(rand(0, 5)),
        'pengirim' => 'PT Pengirim Test',
        'perihal' => 'Test Perihal Surat',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'status' => LetterStatus::Draft->value,
        'created_by' => User::where('email', 'superadmin@siadi.test')->first()->id,
    ], $overrides));
}

// ==================== GUEST ====================

test('guest is redirected to login', function () {
    $this->get(route('admin.incoming-letters.index'))->assertRedirect(route('login'));
    $this->get(route('admin.incoming-letters.create'))->assertRedirect(route('login'));
    $this->post(route('admin.incoming-letters.store'))->assertRedirect(route('login'));
    $this->get(route('admin.incoming-letters.show', 1))->assertRedirect(route('login'));
    $this->get(route('admin.incoming-letters.edit', 1))->assertRedirect(route('login'));
    $this->put(route('admin.incoming-letters.update', 1))->assertRedirect(route('login'));
    $this->delete(route('admin.incoming-letters.destroy', 1))->assertRedirect(route('login'));
});

// ==================== INDEX ====================

test('incoming letters index page displayed for all authorized roles', function () {
    foreach ([$this->superAdmin, $this->adminArsip, $this->pimpinan, $this->petugas] as $user) {
        $response = $this->actingAs($user)->get(route('admin.incoming-letters.index'));
        $response->assertOk();
    }
});

test('index returns letters with stats and filters', function () {
    makeIncomingLetter();
    makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.incoming-letters.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data')
        ->has('stats')
        ->has('filters')
        ->has('units')
    );
});

test('index filters by status', function () {
    makeIncomingLetter(['status' => LetterStatus::Draft->value]);
    makeIncomingLetter(['status' => LetterStatus::Verified->value]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.index', ['status' => 'draft']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data', 1)
    );
});

test('index searches by nomor_surat', function () {
    makeIncomingLetter(['nomor_surat' => 'SPECIAL-12345']);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.index', ['search' => 'SPECIAL-12345']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data', 1)
    );
});

test('index searches by perihal', function () {
    makeIncomingLetter(['perihal' => 'Permohonan Kerjasama']);
    makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.index', ['search' => 'Permohonan']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data', 1)
    );
});

test('index filters by date range', function () {
    makeIncomingLetter(['tanggal_surat' => now()->subMonth()]);
    makeIncomingLetter(['tanggal_surat' => now()]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.index', [
            'dari_tanggal' => now()->subDays(15)->format('Y-m-d'),
            'sampai_tanggal' => now()->format('Y-m-d'),
        ]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data', 1)
    );
});

test('index filters by unit tujuan', function () {
    $unitB = Unit::where('kode_unit', 'UK-002')->first() ?? Unit::factory()->create(['kode_unit' => 'UK-002']);
    makeIncomingLetter(['kode_unit_tujuan' => 'UK-001']);
    makeIncomingLetter(['kode_unit_tujuan' => $unitB->kode_unit]);

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.index', ['kode_unit_tujuan' => 'UK-001']));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/index')
        ->has('letters.data', 1)
    );
});

// ==================== CREATE ====================

test('create page accessible by roles with create permission', function () {
    foreach ([$this->superAdmin, $this->adminArsip, $this->petugas] as $user) {
        $response = $this->actingAs($user)->get(route('admin.incoming-letters.create'));
        $response->assertOk();
    }
});

test('pimpinan can view create page but cannot submit', function () {
    $response = $this->actingAs($this->pimpinan)->get(route('admin.incoming-letters.create'));
    $response->assertOk();

    $response = $this->actingAs($this->pimpinan)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'PIMPINAN/STORE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Pimpinan',
        'perihal' => 'Pimpinan Store',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);
    $response->assertForbidden();
});

test('create page has classifications and units', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.incoming-letters.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/create')
        ->has('classifications')
        ->has('units')
    );
});

// ==================== STORE ====================

test('incoming letter can be stored by super_admin', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'STORE/TEST/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Pengirim Store',
        'perihal' => 'Perihal Store Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $response->assertSessionHas('success', 'Surat masuk berhasil dicatat');

    $this->assertDatabaseHas('incoming_letters', [
        'nomor_surat' => 'STORE/TEST/001',
        'perihal' => 'Perihal Store Test',
        'pengirim' => 'PT Pengirim Store',
        'status' => 'verified',
        'verified_by' => $this->superAdmin->id,
    ]);
});

test('incoming letter can be stored and archived directly', function () {
    RetentionSchedule::where('kode_klasifikasi', 'BA')->update(['is_active' => false]);
    $schedule = RetentionSchedule::factory()->create([
        'classification_id' => ArchiveClassification::where('kode_klasifikasi', 'BA')->value('id'),
        'kode_klasifikasi' => 'BA',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'DIRECT/ARCHIVE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Pengirim Arsip',
        'perihal' => 'Perihal Langsung Arsip',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'langsung_arsip' => 1,
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $response->assertSessionHas('success');

    $letter = IncomingLetter::where('nomor_surat', 'DIRECT/ARCHIVE/001')->firstOrFail();
    expect($letter->archive_id)->not->toBeNull();
    expect($letter->status)->toBe(LetterStatus::Archived);

    $archive = Archive::findOrFail($letter->archive_id);
    expect($archive->retention_schedule_id)->toBe($schedule->id);
    expect($archive->judul_arsip)->toBe('Perihal Langsung Arsip');
    expect($archive->berkas_id)->not->toBeNull();
});

test('incoming letters with same pemberkasan identity use the same berkas', function () {
    $first = makeIncomingLetter(['perihal' => 'Surat Pertama', 'status' => LetterStatus::Verified->value]);
    $second = makeIncomingLetter(['perihal' => 'Surat Kedua', 'status' => LetterStatus::Verified->value]);

    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.archive', $first))
        ->assertRedirect();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.archive', $second))
        ->assertRedirect();

    $firstArchive = Archive::findOrFail($first->fresh()->archive_id);
    $secondArchive = Archive::findOrFail($second->fresh()->archive_id);

    expect($firstArchive->berkas_id)->not->toBeNull();
    expect($secondArchive->berkas_id)->toBe($firstArchive->berkas_id);
});

test('incoming letter can be stored by petugas_pengolah', function () {
    $response = $this->actingAs($this->petugas)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'PETUGAS/STORE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Petugas Store',
        'perihal' => 'Petugas Store Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $this->assertDatabaseHas('incoming_letters', [
        'nomor_surat' => 'PETUGAS/STORE/001',
    ]);
});

test('pimpinan cannot store incoming letters', function () {
    $response = $this->actingAs($this->pimpinan)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'FORBIDDEN/STORE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Forbidden',
        'perihal' => 'Forbidden Store',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $response->assertForbidden();
});

test('incoming letter auto-generates nomor_agenda on store', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'AGENDA/AUTO/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Auto Agenda',
        'perihal' => 'Auto Agenda Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $letter = IncomingLetter::where('nomor_surat', 'AGENDA/AUTO/001')->first();
    expect($letter)->not->toBeNull();
    expect($letter->nomor_agenda)->toMatch('/^SM\/\d{4}\/\d{3}$/');
});

test('incoming letter stored file name follows nomor_agenda pattern', function () {
    Storage::fake('local');

    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'FILE/NAME/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT File Nama',
        'perihal' => 'File Nama Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
        'files' => [UploadedFile::fake()->create('scan.pdf', 100)],
    ])->assertSessionHas('success');

    $letter = IncomingLetter::where('nomor_surat', 'FILE/NAME/001')->first();
    $nomor = preg_replace('/^SM\/\d{4}\//', '', $letter->nomor_agenda);
    $expected = 'incoming-letters/'.$letter->id.'/'.now()->format('Y').'-M-'.$nomor.'.pdf';

    $file = $letter->files()->first();
    expect($file->file_path)->toBe($expected);
    expect($file->nama_file)->toBe(now()->format('Y').'-M-'.$nomor.'.pdf');
});

test('incoming letter can be stored with optional fields', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'OPTIONAL/TEST/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Optional',
        'perihal' => 'Optional Fields Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbatas',
        'sifat' => 'segera',
        'isi_ringkas' => 'Isi ringkas test optional',
        'nomor_berkas' => 'BK-001',
        'tembusan' => 'tembusan@test.com',
        'lampiran' => '3 lembar',
        'catatan' => 'Catatan test optional',
    ]);

    $this->assertDatabaseHas('incoming_letters', [
        'nomor_surat' => 'OPTIONAL/TEST/001',
        'isi_ringkas' => 'Isi ringkas test optional',
        'nomor_berkas' => 'BK-001',
        'lampiran' => '3 lembar',
    ]);
});

test('incoming letter stores legacy form fields', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'LEGACY/FORM/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'pengirim' => 'PT Asal Surat',
        'kode_klasifikasi' => 'BA',
        'indeks' => 'IN-2026/001',
        'isi_ringkas' => 'Isi ringkas dari form lama',
        'keterangan' => 'Keterangan tambahan',
        'penerima' => 'Kepala Sub Bagian Tata Usaha',
    ]);

    $this->assertDatabaseHas('incoming_letters', [
        'nomor_surat' => 'LEGACY/FORM/001',
        'pengirim' => 'PT Asal Surat',
        'indeks' => 'IN-2026/001',
        'keterangan' => 'Keterangan tambahan',
        'penerima' => 'Kepala Sub Bagian Tata Usaha',
    ]);
});

test('store derives perihal and tanggal_diterima when not provided', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'DEFAULT/FIELDS/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'pengirim' => 'PT Default',
        'kode_klasifikasi' => 'BA',
        'isi_ringkas' => 'Perihal otomatis dari isi ringkas',
    ]);

    $this->assertDatabaseHas('incoming_letters', [
        'nomor_surat' => 'DEFAULT/FIELDS/001',
        'perihal' => 'Perihal otomatis dari isi ringkas',
        'tanggal_diterima' => now()->startOfDay(),
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);
});

// ==================== SHOW ====================

test('incoming letter can be shown', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.incoming-letters.show', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/show')
        ->has('letter')
        ->has('units')
    );
});

test('show page loads related data', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.incoming-letters.show', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/show')
        ->where('letter.id', $letter->id)
        ->has('letter.classification')
        ->has('letter.unit_tujuan')
        ->has('letter.creator')
    );
});

// ==================== EDIT ====================

test('edit page accessible by roles with update permission', function () {
    $letter = makeIncomingLetter();

    foreach ([$this->superAdmin, $this->adminArsip, $this->petugas] as $user) {
        $response = $this->actingAs($user)->get(route('admin.incoming-letters.edit', $letter));
        $response->assertOk();
    }
});

test('pimpinan cannot access edit page', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->pimpinan)->get(route('admin.incoming-letters.edit', $letter));
    $response->assertForbidden();
});

test('edit page has letter classifications and units', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.incoming-letters.edit', $letter));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/incoming-letters/edit')
        ->has('letter')
        ->has('classifications')
        ->has('units')
    );
});

// ==================== UPDATE ====================

test('incoming letter can be updated by super_admin', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->put(route('admin.incoming-letters.update', $letter), [
        'nomor_agenda' => $letter->nomor_agenda,
        'nomor_surat' => 'UPDATED/SURAT/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Updated',
        'perihal' => 'Perihal Updated',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => $letter->kode_unit_tujuan,
        'tingkat_keamanan' => 'terbatas',
        'sifat' => 'segera',
        'indeks' => 'IN-UPDATED/001',
        'keterangan' => 'Keterangan updated',
        'penerima' => 'Penerima updated',
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $this->assertDatabaseHas('incoming_letters', [
        'id' => $letter->id,
        'nomor_surat' => 'UPDATED/SURAT/001',
        'perihal' => 'Perihal Updated',
        'pengirim' => 'PT Updated',
        'indeks' => 'IN-UPDATED/001',
        'keterangan' => 'Keterangan updated',
        'penerima' => 'Penerima updated',
    ]);
});

test('incoming letter can be updated by petugas_pengolah', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->petugas)->put(route('admin.incoming-letters.update', $letter), [
        'nomor_agenda' => $letter->nomor_agenda,
        'nomor_surat' => 'PETUGAS/UPDATE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Petugas Update',
        'perihal' => 'Petugas Update',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => $letter->kode_unit_tujuan,
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $this->assertDatabaseHas('incoming_letters', [
        'id' => $letter->id,
        'nomor_surat' => 'PETUGAS/UPDATE/001',
    ]);
});

test('pimpinan cannot update incoming letters', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->pimpinan)->put(route('admin.incoming-letters.update', $letter), [
        'nomor_agenda' => $letter->nomor_agenda,
        'nomor_surat' => 'FORBIDDEN/UPDATE/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Forbidden Update',
        'perihal' => 'Forbidden Update',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $response->assertForbidden();
});

// ==================== DESTROY ====================

test('incoming letter can be destroyed by super_admin', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)->delete(route('admin.incoming-letters.destroy', $letter));

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $this->assertSoftDeleted($letter);
});

test('petugas_pengolah cannot destroy incoming letters', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->petugas)->delete(route('admin.incoming-letters.destroy', $letter));
    $response->assertForbidden();
});

test('pimpinan cannot destroy incoming letters', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->pimpinan)->delete(route('admin.incoming-letters.destroy', $letter));
    $response->assertForbidden();
});

// ==================== VERIFY ====================

test('incoming letter can be verified by authorized user', function () {
    $letter = makeIncomingLetter(['status' => LetterStatus::Draft->value]);

    $response = $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.verify', $letter));

    $response->assertSessionHas('success', 'Surat masuk diverifikasi');
    $this->assertDatabaseHas('incoming_letters', [
        'id' => $letter->id,
        'status' => LetterStatus::Verified->value,
    ]);
});

test('verify updates verified_by and verified_at', function () {
    $letter = makeIncomingLetter(['status' => LetterStatus::Draft->value]);

    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.verify', $letter));

    $letter->refresh();
    expect($letter->verified_by)->toBe($this->superAdmin->id);
    expect($letter->verified_at)->not->toBeNull();
});

test('petugas_pengolah cannot verify incoming letters', function () {
    $letter = makeIncomingLetter(['status' => LetterStatus::Draft->value]);

    $response = $this->actingAs($this->petugas)->post(route('admin.incoming-letters.verify', $letter));
    $response->assertForbidden();
});

test('pimpinan cannot verify incoming letters', function () {
    $letter = makeIncomingLetter(['status' => LetterStatus::Draft->value]);

    $response = $this->actingAs($this->pimpinan)->post(route('admin.incoming-letters.verify', $letter));
    $response->assertForbidden();
});

// ==================== ACTIVITY LOG ====================

test('store creates activity log entry', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'ACTLOG/TEST/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT ActLog',
        'perihal' => 'Activity Log Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $letter = IncomingLetter::where('nomor_surat', 'ACTLOG/TEST/001')->first();
    expect($letter)->not->toBeNull();

    $this->assertDatabaseHas('activity_logs', [
        'subject_type' => 'App\Models\IncomingLetter',
        'subject_id' => $letter->id,
        'action' => 'create',
        'module' => 'incoming_letters',
    ]);
});

test('destroy creates activity log entry', function () {
    $letter = makeIncomingLetter();

    $this->actingAs($this->superAdmin)->delete(route('admin.incoming-letters.destroy', $letter));

    $this->assertDatabaseHas('activity_logs', [
        'subject_type' => 'App\Models\IncomingLetter',
        'subject_id' => $letter->id,
        'action' => 'delete',
        'module' => 'incoming_letters',
    ]);
});

test('verify creates activity log entry', function () {
    $letter = makeIncomingLetter(['status' => LetterStatus::Draft->value]);

    $this->actingAs($this->superAdmin)->post(route('admin.incoming-letters.verify', $letter));

    $this->assertDatabaseHas('activity_logs', [
        'subject_type' => 'App\Models\IncomingLetter',
        'subject_id' => $letter->id,
        'action' => 'verify',
        'module' => 'incoming_letters',
    ]);
});

// ==================== CETAK DISPOSISI ====================

test('incoming letter can be archived with retention schedule and files', function () {
    $classification = ArchiveClassification::where('kode_klasifikasi', 'BA')->first();
    $schedule = RetentionSchedule::factory()->create([
        'classification_id' => $classification->id,
        'kode_klasifikasi' => 'BA',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'is_active' => true,
    ]);
    $letter = makeIncomingLetter([
        'tanggal_surat' => now()->subYears(3),
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
    ]);
    $letter->files()->create([
        'nama_file' => 'surat.pdf',
        'file_path' => 'incoming-letters/'.$letter->id.'/surat.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'surat.pdf',
        'uploaded_by' => $this->superAdmin->id,
    ]);

    $response = $this->actingAs($this->superAdmin)
        ->from(route('admin.incoming-letters.show', $letter))
        ->post(route('admin.incoming-letters.archive', $letter), [
            'retention_schedule_id' => $schedule->id,
        ]);

    $response->assertRedirect(route('admin.incoming-letters.show', $letter));

    $letter->refresh();
    expect($letter->archive_id)->not->toBeNull();
    expect($letter->status)->toBe(LetterStatus::Archived);

    $archive = Archive::find($letter->archive_id);
    expect($archive->judul_arsip)->toBe('Test Perihal Surat');
    expect($archive->kode_unit)->toBe('UK-001');
    expect($archive->retention_schedule_id)->toBe($schedule->id);
    expect($archive->status)->toBe(ArchiveStatus::Inactive);
    $this->assertDatabaseHas('archive_files', [
        'archive_id' => $archive->id,
        'file_path' => 'incoming-letters/'.$letter->id.'/surat.pdf',
    ]);
});

test('surat yang diarsipkan tanpa lokasi membuat berkas draft', function () {
    $letter = makeIncomingLetter();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.archive', $letter))
        ->assertRedirect();

    $archive = Archive::findOrFail($letter->fresh()->archive_id);

    expect($archive->berkas)->not->toBeNull()
        ->and($archive->berkas->status)->toBe('draft')
        ->and($archive->berkas->storage_location_id)->toBeNull();
});

test('incoming letter cannot be archived twice', function () {
    $letter = makeIncomingLetter();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.archive', $letter));
    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.archive', $letter))
        ->assertSessionHas('error');

    expect(Archive::where('keterangan', 'Arsip dari surat masuk '.$letter->nomor_agenda)->count())->toBe(1);
});

test('pimpinan cannot archive incoming letter', function () {
    $letter = makeIncomingLetter();

    $this->actingAs($this->pimpinan)
        ->post(route('admin.incoming-letters.archive', $letter))
        ->assertForbidden();
});

test('guest is redirected to login for cetak disposisi', function () {
    $this->get(route('admin.incoming-letters.disposisi.cetak', 1))->assertRedirect(route('login'));
});

test('lembar disposisi export returns pdf', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.disposisi.cetak', $letter));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
    $response->assertHeader('Content-Disposition', 'inline; filename="lembar-disposisi-'.$letter->nomor_agenda.'.pdf"');
});

test('lembar disposisi export by pimpinan', function () {
    $letter = makeIncomingLetter();

    $response = $this->actingAs($this->pimpinan)
        ->get(route('admin.incoming-letters.disposisi.cetak', $letter));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

// ==================== FILE LAMPIRAN ====================

test('incoming letter file upload stores attachment', function () {
    Storage::fake('local');

    $letter = makeIncomingLetter();

    $this->actingAs($this->superAdmin)
        ->post(route('admin.incoming-letters.files.store', $letter), [
            'file' => UploadedFile::fake()->create('lampiran.pdf', 100),
        ])
        ->assertSessionHas('success');

    $file = $letter->files()->first();
    expect($file)->not->toBeNull();
    expect($file->original_name)->toBe('lampiran.pdf');
    Storage::disk('local')->assertExists($file->file_path);
});

test('incoming letter file download returns attachment', function () {
    Storage::fake('local');

    $letter = makeIncomingLetter();
    $file = $letter->files()->create([
        'nama_file' => 'lampiran.pdf',
        'file_path' => 'incoming-letters/'.$letter->id.'/lampiran.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'lampiran.pdf',
        'uploaded_by' => $this->superAdmin->id,
    ]);
    Storage::disk('local')->put($file->file_path, 'dummy');

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.files.download', [$letter, $file]));

    $response->assertOk();
    $response->assertHeader('Content-Disposition', 'attachment; filename=lampiran.pdf');
});

test('incoming letter file preview streams inline', function () {
    Storage::fake('local');

    $letter = makeIncomingLetter();
    $file = $letter->files()->create([
        'nama_file' => 'lampiran.pdf',
        'file_path' => 'incoming-letters/'.$letter->id.'/lampiran.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'lampiran.pdf',
        'uploaded_by' => $this->superAdmin->id,
    ]);
    Storage::disk('local')->put($file->file_path, 'dummy');

    $response = $this->actingAs($this->superAdmin)
        ->get(route('admin.incoming-letters.files.preview', [$letter, $file]));

    $response->assertOk();
    $response->assertHeader('Content-Disposition', 'inline; filename=lampiran.pdf');
});
