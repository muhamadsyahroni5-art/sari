<?php

use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\ArchiveBorrow;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    Storage::fake();
    $this->user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $this->securityLevel = SecurityLevel::firstOrFail();
});

function makeBerkas(array $overrides = []): ArchiveBerkas
{
    return ArchiveBerkas::create(array_merge([
        'nomor_berkas' => 'B/BA/2026/'.fake()->unique()->randomNumber(4),
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Uji',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::first()->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ], $overrides));
}

test('daftar berkas dapat diakses', function () {
    makeBerkas();

    $this->actingAs($this->user)
        ->get(route('admin.berkas.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/berkas/index')
            ->has('berkas.data')
            ->has('stats')
        );
});

test('form tambah berkas dapat diakses', function () {
    $this->actingAs($this->user)
        ->get(route('admin.berkas.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/berkas/create'));
});

test('berkas dapat disimpan dengan nomor otomatis', function () {
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($this->user)->post(route('admin.berkas.store'), [
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Baru',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ]);

    $berkas = ArchiveBerkas::where('nama_berkas', 'Berkas Baru')->firstOrFail();

    $response->assertRedirect(route('admin.berkas.show', $berkas));
    $this->assertSame('B/BA/2026/001', $berkas->nomor_berkas);
});

test('berkas aktif wajib memiliki lokasi simpan', function () {
    $this->actingAs($this->user)->post(route('admin.berkas.store'), [
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Tanpa Lokasi',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ])->assertSessionHasErrors('storage_location_id');
});

test('berkas draft boleh belum memiliki lokasi simpan', function () {
    $this->actingAs($this->user)->post(route('admin.berkas.store'), [
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Draft',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'kategori_arsip' => 'biasa',
        'status' => 'draft',
    ])->assertSessionHasNoErrors();
});

test('berkas aktif tidak boleh memakai boks inaktif', function () {
    $location = StorageLocation::factory()->inactive()->create();

    $this->actingAs($this->user)->post(route('admin.berkas.store'), [
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Salah Ruang',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ])->assertSessionHasErrors('storage_location_id');
});

test('berkas inaktif tidak boleh memakai boks aktif', function () {
    $location = StorageLocation::factory()->create();

    $this->actingAs($this->user)->post(route('admin.berkas.store'), [
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Inaktif Salah Ruang',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'biasa',
        'status' => 'inactive',
    ])->assertSessionHasErrors('storage_location_id');
});

test('berkas yang diubah menjadi inaktif wajib pindah ke boks inaktif', function () {
    $location = StorageLocation::factory()->create();
    $berkas = makeBerkas(['storage_location_id' => $location->id, 'status' => 'active']);

    $this->actingAs($this->user)->put(route('admin.berkas.update', $berkas), [
        'kode_klasifikasi' => $berkas->kode_klasifikasi,
        'nama_berkas' => $berkas->nama_berkas,
        'tahun' => $berkas->tahun,
        'kode_unit' => $berkas->kode_unit,
        'security_level_id' => $berkas->security_level_id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => $berkas->kategori_arsip,
        'status' => 'inactive',
    ])->assertSessionHasErrors('storage_location_id');
});

test('isi berkas dapat ditambahkan tanpa file untuk arsip biasa', function () {
    $berkas = makeBerkas();

    $this->actingAs($this->user)
        ->post(route('admin.berkas.items.store', $berkas), [
            'judul_arsip' => 'Surat Biasa',
            'tanggal_naskah' => '2026-06-01',
            'jumlah_berkas' => 1,
            'satuan' => 'berkas',
            'security_level_id' => $this->securityLevel->id,
            'tingkat_perkembangan' => 'asli',
        ])
        ->assertRedirect();

    $item = Archive::where('judul_arsip', 'Surat Biasa')->firstOrFail();
    $this->assertSame($berkas->id, $item->berkas_id);
    $this->assertSame(1, $item->nomor_item);
});

test('isi berkas vital wajib upload file', function () {
    $berkas = makeBerkas(['kategori_arsip' => 'vital']);

    $this->actingAs($this->user)
        ->post(route('admin.berkas.items.store', $berkas), [
            'judul_arsip' => 'Surat Vital',
            'tanggal_naskah' => '2026-06-01',
            'jumlah_berkas' => 1,
            'satuan' => 'berkas',
            'security_level_id' => $this->securityLevel->id,
            'media_simpan' => 'kertas',
            'metode_pelindungan' => ['duplication'],
        ])
        ->assertSessionHasErrors('files');

    $this->assertDatabaseMissing('archives', ['judul_arsip' => 'Surat Vital']);
});

test('isi berkas vital membuat register vital otomatis', function () {
    $berkas = makeBerkas(['kategori_arsip' => 'vital']);

    $this->actingAs($this->user)
        ->post(route('admin.berkas.items.store', $berkas), [
            'judul_arsip' => 'Surat Vital Digital',
            'tanggal_naskah' => '2026-06-01',
            'jumlah_berkas' => 1,
            'satuan' => 'berkas',
            'security_level_id' => $this->securityLevel->id,
            'media_simpan' => 'kertas',
            'metode_pelindungan' => ['duplication', 'digitization'],
            'files' => [UploadedFile::fake()->create('vital.pdf', 100)],
        ])
        ->assertRedirect();

    $item = Archive::where('judul_arsip', 'Surat Vital Digital')->firstOrFail();

    $this->assertSame('active', $item->status->value);
    $this->assertSame('vital', $item->kategori_arsip);
    $this->assertDatabaseHas('vital_archive_registers', [
        'archive_id' => $item->id,
        'jenis_item_series' => 'Surat Vital Digital',
    ]);
});

test('berkas yang masih memiliki isi tidak dapat dihapus', function () {
    $berkas = makeBerkas();
    Archive::create([
        'berkas_id' => $berkas->id,
        'nomor_arsip' => 'BA/2026/ITEM-1',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Isi Berkas',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'status' => 'active',
    ]);

    $this->actingAs($this->user)
        ->delete(route('admin.berkas.destroy', $berkas))
        ->assertRedirect();

    $this->assertDatabaseHas('archive_berkas', ['id' => $berkas->id, 'deleted_at' => null]);
});

test('daftar berkas dan daftar isi berkas dapat dicetak', function () {
    $berkas = makeBerkas();

    $this->actingAs($this->user)
        ->get(route('admin.berkas.cetak'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');

    $this->actingAs($this->user)
        ->get(route('admin.berkas.cetak-isi', $berkas))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('label berkas dapat dicetak', function () {
    $berkas = makeBerkas(['storage_location_id' => StorageLocation::factory()->create()->id]);

    $this->actingAs($this->user)
        ->get(route('admin.berkas.label', $berkas))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('daftar isi berkas menampilkan item', function () {
    $berkas = makeBerkas();
    Archive::create([
        'berkas_id' => $berkas->id,
        'nomor_arsip' => 'BA/2026/ITEM-2',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Item Daftar Isi',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'status' => 'active',
    ]);

    $this->actingAs($this->user)
        ->get(route('admin.berkas.items.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/berkas/items')
            ->has('items.data')
        );
});

test('registrasi arsip biasa otomatis membuat berkas', function () {
    $location = StorageLocation::factory()->create();

    $this->actingAs($this->user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/AUTO-BERKAS',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Auto Berkas',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $this->securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'kategori_arsip' => 'biasa',
    ]);

    $archive = Archive::where('nomor_arsip', 'BA/2026/AUTO-BERKAS')->firstOrFail();

    $this->assertNotNull($archive->berkas_id);
    $this->assertSame(1, $archive->nomor_item);
    $this->assertDatabaseHas('archive_berkas', [
        'id' => $archive->berkas_id,
        'nama_berkas' => 'Arsip Auto Berkas',
    ]);
});

test('nomor item tidak bentrok setelah isi berkas dihapus', function () {
    $berkas = makeBerkas(['status' => 'draft']);

    $this->actingAs($this->user)->post(route('admin.berkas.items.store', $berkas), [
        'judul_arsip' => 'Item Pertama',
        'tanggal_naskah' => '2026-06-01',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'security_level_id' => $this->securityLevel->id,
    ])->assertRedirect();

    $first = Archive::where('judul_arsip', 'Item Pertama')->firstOrFail();

    $this->actingAs($this->user)
        ->delete(route('admin.berkas.items.destroy', [$berkas, $first]))
        ->assertRedirect();

    $this->actingAs($this->user)->post(route('admin.berkas.items.store', $berkas), [
        'judul_arsip' => 'Item Kedua',
        'tanggal_naskah' => '2026-06-02',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'security_level_id' => $this->securityLevel->id,
    ])->assertRedirect();

    $this->assertSame(2, Archive::where('judul_arsip', 'Item Kedua')->firstOrFail()->nomor_item);
});

test('isi berkas non-draft tidak dapat dihapus', function () {
    $berkas = makeBerkas(['status' => 'active']);

    $this->actingAs($this->user)->post(route('admin.berkas.items.store', $berkas), [
        'judul_arsip' => 'Item Aktif',
        'tanggal_naskah' => '2026-06-01',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'security_level_id' => $this->securityLevel->id,
    ])->assertRedirect();

    $item = Archive::where('judul_arsip', 'Item Aktif')->firstOrFail();

    $this->actingAs($this->user)
        ->delete(route('admin.berkas.items.destroy', [$berkas, $item]))
        ->assertForbidden();

    expect(Archive::find($item->id))->not->toBeNull();
});

test('identitas berkas terkunci setelah berkas memiliki isi', function () {
    $berkas = makeBerkas();

    $this->actingAs($this->user)->post(route('admin.berkas.items.store', $berkas), [
        'judul_arsip' => 'Isi Terkunci',
        'tanggal_naskah' => '2026-06-01',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'security_level_id' => $this->securityLevel->id,
    ])->assertRedirect();

    $this->actingAs($this->user)->put(route('admin.berkas.update', $berkas), [
        'nama_berkas' => 'Nama Berkas Baru',
        'kode_klasifikasi' => 'TU',
        'tahun' => 2020,
        'kode_unit' => 'UK-002',
        'security_level_id' => $this->securityLevel->id,
        'storage_location_id' => StorageLocation::factory()->create()->id,
        'status' => 'active',
    ])->assertRedirect();

    $berkas->refresh();

    $this->assertSame('Nama Berkas Baru', $berkas->nama_berkas);
    $this->assertSame('BA', $berkas->kode_klasifikasi);
    $this->assertSame(2026, $berkas->tahun);
    $this->assertSame('UK-001', $berkas->kode_unit);
});

test('pindah lokasi berkas mengikuti ke isi berkas dan tercatat', function () {
    $locationA = StorageLocation::factory()->create();
    $locationB = StorageLocation::factory()->create();
    $berkas = makeBerkas(['storage_location_id' => $locationA->id]);

    $this->actingAs($this->user)->post(route('admin.berkas.items.store', $berkas), [
        'judul_arsip' => 'Isi Ikut Pindah',
        'tanggal_naskah' => '2026-06-01',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'security_level_id' => $this->securityLevel->id,
    ])->assertRedirect();

    $item = $berkas->items()->firstOrFail();
    $this->assertSame($locationA->id, $item->storage_location_id);

    $this->actingAs($this->user)->put(route('admin.berkas.update', $berkas), [
        'nama_berkas' => $berkas->nama_berkas,
        'kode_klasifikasi' => $berkas->kode_klasifikasi,
        'tahun' => $berkas->tahun,
        'kode_unit' => $berkas->kode_unit,
        'security_level_id' => $berkas->security_level_id,
        'storage_location_id' => $locationB->id,
        'status' => $berkas->status,
    ])->assertRedirect();

    expect($item->refresh()->storage_location_id)->toBe($locationB->id)
        ->and($item->locations()->count())->toBe(2);
});

test('ubah status berkas menyinkronkan status seluruh isinya', function () {
    $berkas = makeBerkas(['status' => 'active']);
    $items = Archive::factory()->count(2)->active()->create(['berkas_id' => $berkas->id]);

    $berkas->update(['status' => 'inactive']);

    expect($items->map(fn (Archive $item) => $item->fresh()->status->value)->all())
        ->toBe(['inactive', 'inactive']);
});

test('berkas inaktif tidak dapat ditambah isi', function () {
    $berkas = makeBerkas(['status' => 'inactive']);

    $this->actingAs($this->user)
        ->post(route('admin.berkas.items.store', $berkas), [
            'judul_arsip' => 'Item Baru',
            'tanggal_naskah' => '2026-06-01',
            'jumlah_berkas' => 1,
            'satuan' => 'berkas',
            'security_level_id' => $this->securityLevel->id,
        ])
        ->assertSessionHas('error');

    $this->assertDatabaseMissing('archives', ['judul_arsip' => 'Item Baru']);
});

test('berkas inaktif tidak dapat dibuka kembali lewat edit', function () {
    $location = StorageLocation::factory()->create();
    $berkas = makeBerkas(['status' => 'inactive', 'storage_location_id' => $location->id]);

    $this->actingAs($this->user)
        ->put(route('admin.berkas.update', $berkas), [
            'kode_klasifikasi' => 'BA',
            'nama_berkas' => 'Berkas Uji',
            'tahun' => 2026,
            'kode_unit' => 'UK-001',
            'security_level_id' => $this->securityLevel->id,
            'storage_location_id' => $location->id,
            'status' => 'active',
        ])
        ->assertSessionHas('error');

    expect($berkas->fresh()->status)->toBe('inactive');
});

test('berkas dengan arsip yang sedang dipinjam tidak dapat dinonaktifkan', function () {
    $location = StorageLocation::factory()->inactive()->create();
    $berkas = makeBerkas(['status' => 'active', 'storage_location_id' => $location->id]);
    $item = Archive::factory()->active()->create(['berkas_id' => $berkas->id]);
    ArchiveBorrow::factory()->borrowed()->create(['archive_id' => $item->id]);

    $this->actingAs($this->user)
        ->put(route('admin.berkas.update', $berkas), [
            'kode_klasifikasi' => 'BA',
            'nama_berkas' => 'Berkas Uji',
            'tahun' => 2026,
            'kode_unit' => 'UK-001',
            'security_level_id' => $this->securityLevel->id,
            'storage_location_id' => $location->id,
            'status' => 'inactive',
        ])
        ->assertSessionHas('error');

    expect($berkas->fresh()->status)->toBe('active');
});
