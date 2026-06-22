<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private function dropFkIfExists(string $table, string $constraint): void
    {
        try {
            DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$constraint}`");
        } catch (Exception) {
            // already dropped
        }
    }

    public function up(): void
    {
        // 1. Drop all FK constraints referencing units.kode_unit
        $this->dropFkIfExists('archives', 'archives_kode_unit_foreign');
        $this->dropFkIfExists('dispositions', 'dispositions_kepada_kode_unit_foreign');
        $this->dropFkIfExists('incoming_letters', 'incoming_letters_kode_unit_tujuan_foreign');
        $this->dropFkIfExists('outgoing_letters', 'outgoing_letters_kode_unit_pengirim_foreign');
        $this->dropFkIfExists('users', 'users_kode_unit_foreign');
        $this->dropFkIfExists('units', 'units_parent_kode_foreign');

        // 2. Make kode_unit nullable where needed
        try {
            DB::statement('ALTER TABLE `archives` MODIFY `kode_unit` VARCHAR(255) NULL');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `users` MODIFY `kode_unit` VARCHAR(255) NULL');
        } catch (Exception) {
        }

        // 3. Nullify existing references
        DB::table('archives')->update(['kode_unit' => null]);
        DB::table('users')->update(['kode_unit' => null]);

        // 4. Replace units with Kemenag structure
        DB::table('units')->delete();

        $units = [
            ['kode_unit' => 'UK-001', 'nama_unit' => 'Sub Bagian Tata Usaha', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-002', 'nama_unit' => 'Kepegawaian', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-003', 'nama_unit' => 'Keuangan', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-004', 'nama_unit' => 'Perencana', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-005', 'nama_unit' => 'BMN', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-006', 'nama_unit' => 'Umum', 'parent_kode' => 'UK-001', 'status' => 'aktif'],
            ['kode_unit' => 'UK-007', 'nama_unit' => 'Seksi Bimbingan Masyarakat Islam', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-008', 'nama_unit' => 'Seksi Pendidikan Madrasah', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-009', 'nama_unit' => 'Seksi Pendidikan Agama Islam', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-010', 'nama_unit' => 'Seksi Penyelenggara Haji dan Umroh', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-011', 'nama_unit' => 'Seksi Pondok Pesantren dan Pendidikan Diniyah', 'parent_kode' => null, 'status' => 'aktif'],
            ['kode_unit' => 'UK-012', 'nama_unit' => 'Penyelenggaraan Zakat', 'parent_kode' => null, 'status' => 'aktif'],
        ];

        DB::table('units')->insert($units);

        // 5. Re-add FK constraints
        try {
            DB::statement('ALTER TABLE `units` ADD CONSTRAINT `units_parent_kode_foreign` FOREIGN KEY (`parent_kode`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `archives` ADD CONSTRAINT `archives_kode_unit_foreign` FOREIGN KEY (`kode_unit`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `users` ADD CONSTRAINT `users_kode_unit_foreign` FOREIGN KEY (`kode_unit`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `dispositions` ADD CONSTRAINT `dispositions_kepada_kode_unit_foreign` FOREIGN KEY (`kepada_kode_unit`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `incoming_letters` ADD CONSTRAINT `incoming_letters_kode_unit_tujuan_foreign` FOREIGN KEY (`kode_unit_tujuan`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
        try {
            DB::statement('ALTER TABLE `outgoing_letters` ADD CONSTRAINT `outgoing_letters_kode_unit_pengirim_foreign` FOREIGN KEY (`kode_unit_pengirim`) REFERENCES `units`(`kode_unit`) ON DELETE CASCADE');
        } catch (Exception) {
        }
    }

    public function down(): void
    {
        // Irreversible — data has been transformed
    }
};
