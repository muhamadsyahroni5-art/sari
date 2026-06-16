<?php

namespace Database\Factories;

use App\Enums\BorrowStatus;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ArchiveBorrowFactory extends Factory
{
    protected $model = ArchiveBorrow::class;

    public function definition(): array
    {
        return [
            'archive_id' => Archive::factory(),
            'peminjam_id' => User::factory(),
            'status' => BorrowStatus::Requested,
            'alasan_peminjaman' => fake()->sentence(),
            'batas_waktu' => fake()->dateTimeBetween('+1 week', '+1 month')->format('Y-m-d'),
        ];
    }

    public function requested(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BorrowStatus::Requested,
            'disetujui_by' => null,
            'tanggal_pinjam' => null,
            'tanggal_kembali' => null,
        ]);
    }

    public function borrowed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BorrowStatus::Borrowed,
            'disetujui_by' => User::factory(),
            'tanggal_pinjam' => now()->subDays(fake()->numberBetween(1, 10))->format('Y-m-d'),
            'catatan_persetujuan' => fake()->optional(0.5)->sentence(),
        ]);
    }

    public function overdue(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BorrowStatus::Borrowed,
            'disetujui_by' => User::factory(),
            'tanggal_pinjam' => now()->subDays(fake()->numberBetween(15, 30))->format('Y-m-d'),
            'batas_waktu' => now()->subDays(fake()->numberBetween(1, 10))->format('Y-m-d'),
        ]);
    }

    public function returned(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BorrowStatus::Returned,
            'disetujui_by' => User::factory(),
            'tanggal_pinjam' => now()->subDays(fake()->numberBetween(15, 30))->format('Y-m-d'),
            'tanggal_kembali' => now()->subDays(fake()->numberBetween(1, 5))->format('Y-m-d'),
        ]);
    }

    public function rejected(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BorrowStatus::Rejected,
            'disetujui_by' => User::factory(),
            'catatan_persetujuan' => fake()->sentence(),
        ]);
    }
}
