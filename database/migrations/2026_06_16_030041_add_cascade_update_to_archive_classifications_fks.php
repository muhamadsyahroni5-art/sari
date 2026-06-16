<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private array $foreignKeys = [
        'retention_schedules' => 'retention_schedules_kode_klasifikasi_foreign',
        'archive_classifications' => 'archive_classifications_parent_kode_foreign',
        'archives' => 'archives_kode_klasifikasi_foreign',
        'incoming_letters' => 'incoming_letters_kode_klasifikasi_foreign',
        'outgoing_letters' => 'outgoing_letters_kode_klasifikasi_foreign',
    ];

    private function isMySql(): bool
    {
        return DB::connection()->getDriverName() === 'mysql';
    }

    public function up(): void
    {
        if (! $this->isMySql()) {
            return;
        }

        Schema::disableForeignKeyConstraints();

        foreach ($this->foreignKeys as $table => $constraint) {
            DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$constraint}`");
        }

        DB::statement('ALTER TABLE `retention_schedules` ADD CONSTRAINT `retention_schedules_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE CASCADE ON UPDATE CASCADE');
        DB::statement('ALTER TABLE `archive_classifications` ADD CONSTRAINT `archive_classifications_parent_kode_foreign` FOREIGN KEY (`parent_kode`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE SET NULL ON UPDATE CASCADE');
        DB::statement('ALTER TABLE `archives` ADD CONSTRAINT `archives_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT ON UPDATE CASCADE');
        DB::statement('ALTER TABLE `incoming_letters` ADD CONSTRAINT `incoming_letters_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT ON UPDATE CASCADE');
        DB::statement('ALTER TABLE `outgoing_letters` ADD CONSTRAINT `outgoing_letters_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT ON UPDATE CASCADE');

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        if (! $this->isMySql()) {
            return;
        }

        Schema::disableForeignKeyConstraints();

        foreach ($this->foreignKeys as $table => $constraint) {
            DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$constraint}`");
        }

        DB::statement('ALTER TABLE `retention_schedules` ADD CONSTRAINT `retention_schedules_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE CASCADE');
        DB::statement('ALTER TABLE `archive_classifications` ADD CONSTRAINT `archive_classifications_parent_kode_foreign` FOREIGN KEY (`parent_kode`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE SET NULL');
        DB::statement('ALTER TABLE `archives` ADD CONSTRAINT `archives_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT');
        DB::statement('ALTER TABLE `incoming_letters` ADD CONSTRAINT `incoming_letters_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT');
        DB::statement('ALTER TABLE `outgoing_letters` ADD CONSTRAINT `outgoing_letters_kode_klasifikasi_foreign` FOREIGN KEY (`kode_klasifikasi`) REFERENCES `archive_classifications` (`kode_klasifikasi`) ON DELETE RESTRICT');

        Schema::enableForeignKeyConstraints();
    }
};
