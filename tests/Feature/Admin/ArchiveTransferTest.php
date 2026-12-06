<?php

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\ArchiveDisposal;
use App\Models\ArchiveFile;
use App\Models\ArchiveTransfer;
use App\Models\DestructionReport;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

function makeExpiredArchive(string $nomor, int $tahun = 2020, string $unit = 'UK-001'): Archive
{
    $classification = ArchiveClassification::where('kode_klasifikasi', 'BA')->firstOrFail();

    $retention = RetentionSchedule::firstOrCreate(
        ['kode_klasifikasi' => 'BA', 'jenis_arsip' => 'Berkas Uji Transfer'],
        [
            'classification_id' => $classification->id,
            'retensi_aktif_tahun' => 1,
            'retensi_inaktif_tahun' => 2,
            'nasib_akhir' => 'musnah',
            'is_active' => true,
        ]
    );

    return Archive::create([
        'nomor_arsip' => $nomor,
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Transfer '.$nomor,
        'tahun' => $tahun,
        'kode_unit' => $unit,
        'security_level_id' => SecurityLevel::where('kode_keamanan', 'SK-TB')->value('id'),
        'retention_schedule_id' => $retention->id,
        'status' => ArchiveStatus::Active,
        'jumlah_berkas' => 1,
        'satuan' => 'berkas',
    ]);
}

test('usulan pemindahan inaktif dapat dibuat dengan multi arsip', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $destination = StorageLocation::factory()->inactive()->create();
    $first = makeExpiredArchive('BA/2020/TRF-1');
    $second = makeExpiredArchive('BA/2020/TRF-2');

    $response = $this->actingAs($user)->post(route('admin.transfers.store'), [
        'archive_ids' => [$first->id, $second->id],
        'tujuan_storage_location_id' => $destination->id,
        'catatan' => 'Pemindahan uji',
    ]);

    $transfer = ArchiveTransfer::firstOrFail();

    $response->assertRedirect(route('admin.transfers.show', $transfer));
    $this->assertSame(2, $transfer->archives()->count());
    $this->assertSame('draft', $transfer->status->value);
});

test('tujuan pemindahan harus boks inaktif', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $destination = StorageLocation::factory()->create();
    $archive = makeExpiredArchive('BA/2020/TRF-AKTIF');

    $this->actingAs($user)
        ->from(route('admin.transfers.create'))
        ->post(route('admin.transfers.store'), [
            'archive_ids' => [$archive->id],
            'tujuan_storage_location_id' => $destination->id,
        ])
        ->assertSessionHasErrors('tujuan_storage_location_id');

    $this->assertDatabaseCount('archive_transfers', 0);
});

test('alur pemindahan inaktif lengkap mengubah status arsip dan lokasi', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $destination = StorageLocation::factory()->inactive()->create();
    $archive = makeExpiredArchive('BA/2020/TRF-FLOW');

    $this->actingAs($user)->post(route('admin.transfers.store'), [
        'archive_ids' => [$archive->id],
        'tujuan_storage_location_id' => $destination->id,
    ]);

    $transfer = ArchiveTransfer::firstOrFail();

    $this->actingAs($user)->post(route('admin.transfers.submit', $transfer))->assertRedirect();
    $this->assertSame('submitted', $transfer->fresh()->status->value);

    $this->actingAs($user)->post(route('admin.transfers.verify', $transfer))->assertRedirect();
    $this->assertSame('verified', $transfer->fresh()->status->value);

    $this->actingAs($user)->post(route('admin.transfers.approve', $transfer))->assertRedirect();
    $this->assertSame('approved', $transfer->fresh()->status->value);

    $this->actingAs($user)->post(route('admin.transfers.complete', $transfer))->assertRedirect();

    $transfer->refresh();
    $archive->refresh();

    $this->assertSame('completed', $transfer->status->value);
    $this->assertSame(ArchiveStatus::Inactive, $archive->status);
    $this->assertSame($destination->id, $archive->storage_location_id);
    $this->assertNotNull($transfer->tanggal_pindah);
});

test('arsip dari unit berbeda ditolak', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $destination = StorageLocation::factory()->inactive()->create();
    $first = makeExpiredArchive('BA/2020/TRF-U1', 2020, 'UK-001');
    $second = makeExpiredArchive('BA/2020/TRF-U2', 2020, 'UK-008');

    $this->actingAs($user)
        ->from(route('admin.transfers.create'))
        ->post(route('admin.transfers.store'), [
            'archive_ids' => [$first->id, $second->id],
            'tujuan_storage_location_id' => $destination->id,
        ])
        ->assertSessionHasErrors('archive_ids');

    $this->assertDatabaseCount('archive_transfers', 0);
});

test('berita acara pemindahan dapat dicetak', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $destination = StorageLocation::factory()->inactive()->create();
    $archive = makeExpiredArchive('BA/2020/TRF-PDF');

    $this->actingAs($user)->post(route('admin.transfers.store'), [
        'archive_ids' => [$archive->id],
        'tujuan_storage_location_id' => $destination->id,
    ]);

    $transfer = ArchiveTransfer::firstOrFail();

    $this->actingAs($user)
        ->get(route('admin.transfers.cetak', $transfer))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('berita acara penyusutan dapat dicetak', function () {
    $user = User::where('email', 'superadmin@siadi.test')->firstOrFail();
    $archive = makeExpiredArchive('BA/2020/DISPOSAL');

    $disposal = ArchiveDisposal::create([
        'nomor_usul' => 'USUL-2020-001',
        'archive_id' => $archive->id,
        'jenis' => 'musnah',
        'status' => 'destroyed',
        'alasan' => 'Retensi habis',
        'created_by' => $user->id,
    ]);

    DestructionReport::create([
        'archive_disposal_id' => $disposal->id,
        'nomor_berita_acara' => 'BA-MUSNAH-TEST-001',
        'tanggal_musnah' => now(),
        'cara_musnah' => 'Dihancurkan',
        'executed_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('admin.disposals.cetak-berita-acara', $disposal))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('arsip rahasia tidak dapat dilihat tanpa izin keamanan', function () {
    $petugas = User::where('email', 'petugas@siadi.test')->firstOrFail();
    $rahasia = SecurityLevel::where('kode_keamanan', 'SK-R')->firstOrFail();

    $archive = Archive::create([
        'nomor_arsip' => 'BA/2026/RAHASIA',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Rahasia',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $rahasia->id,
        'status' => ArchiveStatus::Active,
    ]);

    $this->actingAs($petugas)->get(route('admin.archives.show', $archive))->assertForbidden();
    $this->actingAs($petugas)->get(route('admin.archives.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where(
            'archives.data',
            fn ($data) => ! collect($data)->pluck('id')->contains($archive->id)
        ));
});

test('akses arsip mengikuti tingkat keamanan pengguna', function () {
    $admin = User::where('email', 'admin@siadi.test')->firstOrFail();
    $pimpinan = User::where('email', 'pimpinan@siadi.test')->firstOrFail();

    $rahasia = SecurityLevel::where('kode_keamanan', 'SK-R')->firstOrFail();
    $sangatRahasia = SecurityLevel::where('kode_keamanan', 'SK-SR')->firstOrFail();

    $archiveRahasia = Archive::create([
        'nomor_arsip' => 'BA/2026/R-ADMIN',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Rahasia Admin',
        'tahun' => 2026,
        'kode_unit' => 'UK-006',
        'security_level_id' => $rahasia->id,
        'status' => ArchiveStatus::Active,
    ]);

    $archiveSangatRahasia = Archive::create([
        'nomor_arsip' => 'BA/2026/SR-PIMPINAN',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip Sangat Rahasia',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => $sangatRahasia->id,
        'status' => ArchiveStatus::Active,
    ]);

    $this->actingAs($admin)->get(route('admin.archives.show', $archiveRahasia))->assertOk();
    $this->actingAs($admin)->get(route('admin.archives.show', $archiveSangatRahasia))->assertForbidden();
    $this->actingAs($pimpinan)->get(route('admin.archives.show', $archiveSangatRahasia))->assertOk();
});

test('file arsip rahasia tidak dapat diunduh tanpa izin keamanan', function () {
    Storage::fake();
    $petugas = User::where('email', 'petugas@siadi.test')->firstOrFail();
    $rahasia = SecurityLevel::where('kode_keamanan', 'SK-R')->firstOrFail();

    $archive = Archive::create([
        'nomor_arsip' => 'BA/2026/FILE-RAHASIA',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Arsip File Rahasia',
        'tahun' => 2026,
        'kode_unit' => 'UK-008',
        'security_level_id' => $rahasia->id,
        'status' => ArchiveStatus::Active,
    ]);

    $file = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'rahasia.pdf',
        'file_path' => 'archives/rahasia.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'original_name' => 'rahasia.pdf',
    ]);

    $this->actingAs($petugas)->get(route('admin.archive-files.download', $file))->assertForbidden();
});
