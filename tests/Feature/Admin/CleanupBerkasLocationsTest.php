<?php

use App\Models\Archive;
use App\Models\ArchiveBerkas;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use Database\Seeders\DatabaseSeeder;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

function makeCleanupBerkas(array $overrides = []): ArchiveBerkas
{
    return ArchiveBerkas::create(array_merge([
        'nomor_berkas' => 'B/CLEAN/2026/'.fake()->unique()->numerify('####'),
        'nomor_urut' => 1,
        'kode_klasifikasi' => 'BA',
        'nama_berkas' => 'Berkas Cleanup',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::firstOrFail()->id,
        'kategori_arsip' => 'biasa',
        'status' => 'active',
    ], $overrides));
}

test('cleanup mengisi lokasi berkas dari isinya dan merapikan status lama', function () {
    $location = StorageLocation::factory()->create();

    $withItemLocation = makeCleanupBerkas();
    Archive::create([
        'berkas_id' => $withItemLocation->id,
        'nomor_arsip' => 'BA/2026/CLEAN-ITEM',
        'kode_klasifikasi' => 'BA',
        'judul_arsip' => 'Item Cleanup',
        'tahun' => 2026,
        'kode_unit' => 'UK-001',
        'security_level_id' => SecurityLevel::firstOrFail()->id,
        'storage_location_id' => $location->id,
    ]);

    $legacyVital = makeCleanupBerkas(['status' => 'vital']);
    $draft = makeCleanupBerkas(['status' => 'draft']);

    $this->artisan('app:cleanup-berkas-locations')->assertSuccessful();

    expect($withItemLocation->fresh()->storage_location_id)->toBe($location->id)
        ->and($legacyVital->fresh()->kategori_arsip)->toBe('vital')
        ->and($legacyVital->fresh()->status)->toBe('draft')
        ->and($draft->fresh()->status)->toBe('draft');
});
