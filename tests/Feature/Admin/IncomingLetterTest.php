<?php

use App\Enums\LetterStatus;
use App\Models\IncomingLetter;
use App\Models\Unit;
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
    ]);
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
    expect($letter->nomor_agenda)->toMatch('/^SM\/\d{4}\/\d{4}$/');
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
    ]);

    $response->assertRedirect(route('admin.incoming-letters.index'));
    $this->assertDatabaseHas('incoming_letters', [
        'id' => $letter->id,
        'nomor_surat' => 'UPDATED/SURAT/001',
        'perihal' => 'Perihal Updated',
        'pengirim' => 'PT Updated',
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
