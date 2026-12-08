<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveClassification;
use App\Models\GuardedArchive;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\User;
use App\Models\VitalArchiveRegister;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index shows archives', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.archives.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/index')
    );
});

test('archives can be filtered by those without berkas', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $berkas = ArchiveBerkas::create([
        'nomor_berkas' => 'B/BA/2026/999',
        'nomor_urut' => 999,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Filter',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ]);

    Archive::create([
        'berkas_id' => $berkas->id,
        'nomor_arsip' => 'BA/2026/WITH-BERKAS',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Sudah Dalam Berkas',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
    ]);

    $withoutBerkas = Archive::create([
        'nomor_arsip' => 'BA/2026/WITHOUT-BERKAS',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Tanpa Berkas',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.index', ['tanpa_berkas' => 1]));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/archives/index')
        ->has('archives.data', 1)
        ->where('archives.data.0.id', $withoutBerkas->id)
    );
});

test('create archive redirects to berkas create', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.archives.create'));

    $response->assertRedirect(route('admin.berkas.create'));
});

test('archive can be stored', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Test Siadi',
        'uraian' => 'Uraian arsip untuk testing',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'files' => [UploadedFile::fake()->create('dokumen.pdf', 100)],
    ]);

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'nomor_arsip' => 'BA/2026/001',
        'kode_klasifikasi' => 'BA',
        'tahun' => 2026,
        'judul_arsip' => 'Arsip Test Siadi',
        'status' => 'active',
    ]);
});

test('archive attached to existing berkas inherits its category', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();
    $berkas = ArchiveBerkas::create([
        'nomor_berkas' => 'B/BA/2026/998',
        'nomor_urut' => 998,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Vital',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'kategori_arsip' => 'vital',
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/INHERIT-VITAL',
        'berkas_id' => $berkas->id,
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Ikut Kategori Berkas',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ]);

    $response->assertRedirect(route('admin.archives.index'));

    $archive = Archive::where('nomor_arsip', 'BA/2026/INHERIT-VITAL')->firstOrFail();
    $this->assertSame($berkas->id, $archive->berkas_id);
    $this->assertSame('vital', $archive->kategori_arsip);
});

test('archive can be shown', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-002',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Untuk Ditampilkan',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.show', $archive));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/archives/show')
    );
});

test('archive can be verified', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-003',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Untuk Diverifikasi',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->from(route('admin.archives.index'))
        ->post(route('admin.archives.verify', $archive));

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $user->id,
    ]);
});

test('kepala seksi can verify archive in own unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-KASEK-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Unit Kepala Seksi',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $securityLevel->id,
        'created_by' => $kepalaSeksi->id,
    ]);

    $response = $this->actingAs($kepalaSeksi)->from(route('admin.archives.index'))
        ->post(route('admin.archives.verify', $archive));

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $kepalaSeksi->id,
    ]);
});

test('kepala seksi cannot verify archive from another unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-KASEK-002',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Unit Lain',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'created_by' => $kepalaSeksi->id,
    ]);

    $this->actingAs($kepalaSeksi)
        ->post(route('admin.archives.verify', $archive))
        ->assertForbidden();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'draft',
        'verified_by' => null,
    ]);
});

test('petugas pengolah cannot verify archive', function () {
    $petugas = User::where('email', 'petugas@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $archive = Archive::create([
        'nomor_arsip' => 'ARSIP-2026-PETUGAS-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Petugas',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $securityLevel->id,
        'created_by' => $petugas->id,
    ]);

    $this->actingAs($petugas)
        ->post(route('admin.archives.verify', $archive))
        ->assertForbidden();
});

test('kepala seksi can approve archive in own unit', function () {
    $kepalaSeksi = User::where('email', 'kasek@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'verification',
        'tahun' => now()->year,
        'retention_schedule_id' => RetentionSchedule::where('retensi_aktif_tahun', '>=', 1)->firstOrFail()->id,
        'verified_by' => $kepalaSeksi->id,
        'verified_at' => now(),
    ]);

    $this->actingAs($kepalaSeksi)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('kepala sub bagian can verify and approve archive in own unit', function () {
    $kepalaSubBagian = User::where('email', 'kasubbag@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'draft',
        'tahun' => now()->year,
        'retention_schedule_id' => RetentionSchedule::where('retensi_aktif_tahun', '>=', 1)->firstOrFail()->id,
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.verify', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
        'verified_by' => $kepalaSubBagian->id,
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('kepala sub bagian cannot approve archive from another unit', function () {
    $kepalaSubBagian = User::where('email', 'kasubbag@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-001',
        'status' => 'verification',
    ]);

    $this->actingAs($kepalaSubBagian)
        ->post(route('admin.archives.approve', $archive))
        ->assertForbidden();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'verification',
    ]);
});

test('pimpinan can approve archive from any unit', function () {
    $pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $archive = Archive::factory()->create([
        'kode_unit' => 'UK-008',
        'status' => 'verification',
        'tahun' => now()->year,
        'retention_schedule_id' => RetentionSchedule::where('retensi_aktif_tahun', '>=', 1)->firstOrFail()->id,
    ]);

    $this->actingAs($pimpinan)
        ->post(route('admin.archives.approve', $archive))
        ->assertRedirect();

    $this->assertDatabaseHas('archives', [
        'id' => $archive->id,
        'status' => 'active',
    ]);
});

test('guest is redirected when accessing archives', function () {
    $response = $this->get(route('admin.archives.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.archives.create'));
    $response->assertRedirect(route('login'));
});

test('daftar arsip aktif can be printed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'BA/2026/PRINT-AKTIF',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Aktif Cetak',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'active',
        'jumlah_berkas' => 2,
        'satuan' => 'berkas',
        'keterangan' => 'Keterangan cetak',
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.cetak-daftar', 'aktif'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('daftar arsip inaktif can be printed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'BA/2026/PRINT-INAKTIF',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Inaktif Cetak',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'inactive',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.cetak-daftar', 'inaktif'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('daftar arsip semua dapat dicetak', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $this->actingAs($user)
        ->get(route('admin.archives.cetak-daftar', 'semua'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('daftar arsip dapat diekspor excel dengan filter', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();

    Archive::create([
        'nomor_arsip' => 'BA/2026/EXPORT-BA',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Export BA',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'active',
    ]);

    Archive::create([
        'nomor_arsip' => 'HJ/2026/EXPORT-HJ',
        'kode_klasifikasi' => 'HJ',
        'judul_arsip' => 'Arsip Export HJ',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->get(route('admin.archives.export-excel', ['kode_klasifikasi' => 'HJ']));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
});

test('arsip biasa dapat disimpan tanpa upload file', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/TANPA-FILE',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Biasa Tanpa File',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'kategori_arsip' => 'biasa',
    ]);

    $response->assertRedirect(route('admin.archives.index'));
    $this->assertDatabaseHas('archives', [
        'nomor_arsip' => 'BA/2026/TANPA-FILE',
        'kategori_arsip' => 'biasa',
    ]);
    $this->assertDatabaseCount('vital_archive_registers', 0);
    $this->assertDatabaseCount('guarded_archives', 0);
});

test('arsip vital wajib upload file', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/VITAL-TANPA-FILE',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Vital Tanpa File',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'kategori_arsip' => 'vital',
        'media_simpan' => 'kertas',
        'metode_pelindungan' => ['duplication'],
    ]);

    $response->assertSessionHasErrors('files');
    $this->assertDatabaseMissing('archives', ['nomor_arsip' => 'BA/2026/VITAL-TANPA-FILE']);
});

test('arsip vital dibuatkan register otomatis dari form utama', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/VITAL-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Vital Otomatis',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'kategori_arsip' => 'vital',
        'media_simpan' => 'kertas',
        'metode_pelindungan' => ['duplication', 'digitization'],
        'files' => [UploadedFile::fake()->create('dokumen.pdf', 100)],
    ]);

    $response->assertRedirect(route('admin.archives.index'));

    $archive = Archive::where('nomor_arsip', 'BA/2026/VITAL-001')->firstOrFail();
    $this->assertSame('vital', $archive->kategori_arsip);
    $this->assertNotSame('vital', $archive->status->value);

    $register = VitalArchiveRegister::where('archive_id', $archive->id)->firstOrFail();
    $this->assertSame('Arsip Vital Otomatis', $register->jenis_item_series);
    $this->assertSame(['duplication', 'digitization'], $register->metode_pelindungan);
});

test('arsip terjaga dibuatkan register otomatis dari form utama', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $securityLevel = SecurityLevel::first();
    $location = StorageLocation::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.store'), [
        'nomor_arsip' => 'BA/2026/TERJAGA-001',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Terjaga Otomatis',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $location->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
        'kategori_arsip' => 'terjaga',
        'kategori_terjaga' => 'kependudukan',
        'dasar_penetapan' => 'Dasar penetapan uji',
        'files' => [UploadedFile::fake()->create('dokumen.pdf', 100)],
    ]);

    $response->assertRedirect(route('admin.archives.index'));

    $archive = Archive::where('nomor_arsip', 'BA/2026/TERJAGA-001')->firstOrFail();
    $this->assertSame('terjaga', $archive->kategori_arsip);

    $guarded = GuardedArchive::where('archive_id', $archive->id)->firstOrFail();
    $this->assertSame('kependudukan', $guarded->kategori->value);
    $this->assertSame('Dasar penetapan uji', $guarded->dasar_penetapan);
});

test('sinkronisasi retensi mengirim notifikasi JRA ke unit pengolah', function () {
    $petugas = User::where('email', 'petugas@siadi.test')->firstOrFail();
    $otherUnitUser = User::where('email', 'admin@siadi.test')->firstOrFail();

    $classification = ArchiveClassification::where('kode_klasifikasi', 'BA')->firstOrFail();

    $retention = RetentionSchedule::create([
        'classification_id' => $classification->id,
        'kode_klasifikasi' => 'BA',
        'jenis_arsip' => 'Arsip Notifikasi JRA',
        'retensi_aktif_tahun' => 1,
        'retensi_inaktif_tahun' => 2,
        'nasib_akhir' => 'musnah',
        'is_active' => true,
    ]);

    $archive = Archive::create([
        'nomor_arsip' => 'BA/2020/NOTIF-JRA',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Habis Retensi',
        'tahun' => now()->year - 2,
        'kode_unit' => $petugas->kode_unit,
        'security_level_id' => SecurityLevel::firstOrFail()->id,
        'retention_schedule_id' => $retention->id,
        'status' => 'active',
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ]);

    $this->artisan('archives:sync-retention')->assertSuccessful();

    $this->assertSame('inactive', $archive->fresh()->status->value);
    $this->assertDatabaseHas('notifications', [
        'notifiable_id' => $petugas->id,
        'notifiable_type' => User::class,
    ]);
    $this->assertDatabaseMissing('notifications', [
        'notifiable_id' => $otherUnitUser->id,
        'notifiable_type' => User::class,
    ]);
});

test('pindah lokasi satu isi berkas memindahkan seluruh berkas', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $securityLevel = SecurityLevel::firstOrFail();
    $locationA = StorageLocation::factory()->create();
    $locationB = StorageLocation::factory()->create();

    $berkas = ArchiveBerkas::create([
        'nomor_berkas' => 'B/BA/2026/PINDAH',
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Pindah',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $locationA->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ]);

    $makeItem = fn (string $nomor) => Archive::create([
        'berkas_id' => $berkas->id,
        'nomor_arsip' => $nomor,
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => $nomor,
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'storage_location_id' => $locationA->id,
    ]);

    $archive = $makeItem('BA/2026/PINDAH-1');
    $sibling = $makeItem('BA/2026/PINDAH-2');

    $this->actingAs($user)->put(route('admin.archives.update', $archive), [
        'nomor_arsip' => $archive->nomor_arsip,
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => $archive->judul_arsip,
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $securityLevel->id,
        'status' => 'active',
        'storage_location_id' => $locationB->id,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ])->assertRedirect();

    expect($archive->fresh()->storage_location_id)->toBe($locationB->id)
        ->and($sibling->fresh()->storage_location_id)->toBe($locationB->id)
        ->and($berkas->fresh()->storage_location_id)->toBe($locationB->id);
});

test('status arsip tidak dapat diubah menjadi dimusnahkan lewat ubah status manual', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $archive = Archive::factory()->active()->create();

    $this->actingAs($user)
        ->post(route('admin.archives.change-status', [$archive, 'destroyed']))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect($archive->fresh()->status->value)->toBe('active');
});

function makeStatusBerkas(string $status = 'active'): ArchiveBerkas
{
    return ArchiveBerkas::create([
        'nomor_berkas' => 'B/BA/2026/'.fake()->unique()->randomNumber(4),
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Status',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::firstOrFail()->id,
        'status' => $status,
    ]);
}

test('status arsip dalam berkas tidak dapat diubah per item', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $berkas = makeStatusBerkas();
    $archive = Archive::factory()->active()->create(['berkas_id' => $berkas->id]);

    $this->actingAs($user)
        ->post(route('admin.archives.change-status', [$archive, 'inactive']))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});

test('edit arsip dalam berkas tidak dapat mengubah status', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $location = StorageLocation::factory()->create();
    $berkas = makeStatusBerkas();
    $berkas->update(['storage_location_id' => $location->id]);
    $archive = Archive::factory()->active()->create([
        'berkas_id' => $berkas->id,
        'storage_location_id' => $location->id,
    ]);

    $this->actingAs($user)->put(route('admin.archives.update', $archive), [
        'nomor_arsip' => $archive->nomor_arsip,
        'kode_klasifikasi' => $archive->kode_klasifikasi,
        'judul_arsip' => $archive->judul_arsip,
        'tahun' => $archive->tahun,
        'kode_unit' => $archive->kode_unit,
        'security_level_id' => $archive->security_level_id,
        'status' => 'inactive',
        'storage_location_id' => $location->id,
        'jumlah_berkas' => $archive->jumlah_berkas,
        'satuan' => $archive->satuan,
    ])->assertRedirect();

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});

test('perintah normalisasi menyamakan status arsip dengan berkas', function () {
    $berkas = makeStatusBerkas();
    $archive = Archive::factory()->draft()->create(['berkas_id' => $berkas->id]);

    $this->artisan('app:normalize-archive-status', ['--dry-run' => true])->assertSuccessful();

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Draft);

    $this->artisan('app:normalize-archive-status')->assertSuccessful();

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});

test('ubah status arsip ditolak jika lokasi simpan tidak cocok', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $location = StorageLocation::factory()->create(['jenis_lokasi' => 'active']);
    $archive = Archive::factory()->active()->create(['storage_location_id' => $location->id]);

    $this->actingAs($user)
        ->post(route('admin.archives.change-status', [$archive, 'inactive']))
        ->assertSessionHasErrors('storage_location_id');

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});

test('edit arsip ditolak jika status dan lokasi simpan tidak cocok', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $location = StorageLocation::factory()->create(['jenis_lokasi' => 'active']);
    $archive = Archive::factory()->active()->create(['storage_location_id' => $location->id]);

    $this->actingAs($user)->put(route('admin.archives.update', $archive), [
        'nomor_arsip' => $archive->nomor_arsip,
        'kode_klasifikasi' => $archive->kode_klasifikasi,
        'judul_arsip' => $archive->judul_arsip,
        'tahun' => $archive->tahun,
        'kode_unit' => $archive->kode_unit,
        'security_level_id' => $archive->security_level_id,
        'status' => 'inactive',
        'storage_location_id' => $location->id,
        'jumlah_berkas' => $archive->jumlah_berkas,
        'satuan' => $archive->satuan,
    ])->assertSessionHasErrors('storage_location_id');

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});

test('daftar arsip default menyembunyikan arsip permanen', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $permanent = Archive::factory()->create(['status' => ArchiveStatus::Permanent]);
    $expectedTotal = Archive::where('status', '!=', ArchiveStatus::Permanent)->count();

    $this->actingAs($user)->get(route('admin.archives.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/archives/index')
            ->where('stats.total', $expectedTotal)
            ->where('archives.data', fn ($data) => ! collect($data)->pluck('id')->contains($permanent->id)));
});

test('daftar arsip menampilkan arsip permanen saat difilter', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $permanent = Archive::factory()->create(['status' => ArchiveStatus::Permanent]);

    $this->actingAs($user)->get(route('admin.archives.index', ['status' => 'permanent']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/archives/index')
            ->where('archives.data', fn ($data) => collect($data)->pluck('id')->contains($permanent->id)));
});

test('status arsip permanen tidak dapat diubah manual', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $location = StorageLocation::factory()->inactive()->create();
    $archive = Archive::factory()->create([
        'status' => ArchiveStatus::Permanent,
        'storage_location_id' => $location->id,
    ]);

    $this->actingAs($user)
        ->post(route('admin.archives.change-status', [$archive, 'inactive']))
        ->assertSessionHas('error');

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Permanent);
});

test('arsip yang sedang dipinjam tidak dapat dinonaktifkan', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $location = StorageLocation::factory()->inactive()->create();
    $archive = Archive::factory()->active()->create(['storage_location_id' => $location->id]);
    ArchiveBorrow::factory()->borrowed()->create(['archive_id' => $archive->id]);

    $this->actingAs($user)
        ->post(route('admin.archives.change-status', [$archive, 'inactive']))
        ->assertSessionHas('error');

    expect($archive->fresh()->status)->toBe(ArchiveStatus::Active);
});
