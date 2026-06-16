<?php

namespace Database\Factories;

use App\Enums\ArchiveStatus;
use App\Models\Archive;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ArchiveFactory extends Factory
{
    protected $model = Archive::class;

    public function definition(): array
    {
        $classification = ArchiveClassification::where('is_active', true)->inRandomOrder()->first()
            ?? ArchiveClassification::factory()->create();
        $unit = Unit::where('status', 'aktif')->inRandomOrder()->first();
        $securityLevel = SecurityLevel::where('is_active', true)->inRandomOrder()->first()
            ?? SecurityLevel::factory()->create();

        $nomorArsip = $classification->kode_klasifikasi.'/'.date('Y').'/'.str_pad(fake()->unique()->numberBetween(1, 999), 3, '0', STR_PAD_LEFT);

        return [
            'nomor_arsip' => $nomorArsip,
            'kode_klasifikasi' => $classification->kode_klasifikasi,
            'judul_arsip' => fake()->sentence(5),
            'uraian' => fake()->optional(0.7)->sentence(),
            'tahun' => fake()->numberBetween(2020, 2025),
            'kode_unit' => $unit?->kode_unit,
            'security_level_id' => $securityLevel->id,
            'status' => ArchiveStatus::Draft,
            'storage_location_id' => StorageLocation::inRandomOrder()->first()?->id,
            'retention_schedule_id' => RetentionSchedule::where('is_active', true)->inRandomOrder()->first()?->id,
            'jumlah_berkas' => fake()->numberBetween(1, 10),
            'satuan' => fake()->randomElement(['berkas', 'dokumen', 'bundel']),
            'keterangan' => fake()->optional(0.5)->sentence(),
            'created_by' => User::inRandomOrder()->first()?->id ?? 1,
        ];
    }

    public function draft(): static
    {
        return $this->state(fn () => [
            'status' => ArchiveStatus::Draft,
            'verified_by' => null,
            'verified_at' => null,
        ]);
    }

    public function verification(): static
    {
        return $this->state(fn () => [
            'status' => ArchiveStatus::Verification,
            'verified_by' => null,
            'verified_at' => null,
        ]);
    }

    public function active(): static
    {
        return $this->state(fn () => [
            'status' => ArchiveStatus::Active,
            'verified_by' => User::whereHas('roles', fn ($q) => $q->whereIn('name', ['super_admin', 'admin_arsip', 'pimpinan']))->inRandomOrder()->first()?->id ?? 1,
            'verified_at' => now(),
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => [
            'status' => ArchiveStatus::Inactive,
            'verified_by' => User::whereHas('roles', fn ($q) => $q->whereIn('name', ['super_admin', 'admin_arsip', 'pimpinan']))->inRandomOrder()->first()?->id ?? 1,
            'verified_at' => now(),
        ]);
    }
}
