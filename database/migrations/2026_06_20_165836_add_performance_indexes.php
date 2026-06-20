<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Archives — most common query patterns
        Schema::table('archives', function (Blueprint $table) {
            $table->index(['status', 'kode_unit']);
            $table->index(['status', 'created_at']);
            $table->index(['kode_unit', 'created_at']);
            $table->index(['kode_klasifikasi', 'created_at']);
            $table->index('created_by');
            $table->index('retention_schedule_id');
        });

        // Archive borrows
        Schema::table('archive_borrows', function (Blueprint $table) {
            $table->index(['status', 'batas_waktu']);
            $table->index(['status', 'created_at']);
            $table->index(['peminjam_id', 'created_at']);
            $table->index('tanggal_kembali');
        });

        // Archive disposals
        Schema::table('archive_disposals', function (Blueprint $table) {
            $table->index(['status', 'created_at']);
        });

        // Digitizations
        Schema::table('digitizations', function (Blueprint $table) {
            $table->index(['status', 'created_at']);
        });

        // Incoming/Outgoing letters
        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->index('created_at');
            $table->index(['kode_unit_tujuan', 'status']);
        });

        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->index('created_at');
            $table->index(['status', 'created_at']);
        });

        // Activity logs
        Schema::table('activity_logs', function (Blueprint $table) {
            $table->index(['module', 'created_at']);
        });

        // Archive files
        Schema::table('archive_files', function (Blueprint $table) {
            $table->index(['archive_id', 'is_primary']);
        });

        // Pivot table for dispositions
        Schema::table('disposition_units', function (Blueprint $table) {
            $table->index('kode_unit');
        });

        // Guarded archives
        Schema::table('guarded_archives', function (Blueprint $table) {
            $table->index('unit_pengolah');
        });

        // Vital archive registers
        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->index('tgl_evaluasi_berikutnya');
        });

        // Re-add index on positions.kode_unit (was dropped in a previous migration)
        Schema::table('positions', function (Blueprint $table) {
            $table->index('kode_unit');
        });

        // Storage locations
        Schema::table('storage_locations', function (Blueprint $table) {
            $table->index('ruang');
        });
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            $table->dropIndex(['status', 'kode_unit']);
            $table->dropIndex(['status', 'created_at']);
            $table->dropIndex(['kode_unit', 'created_at']);
            $table->dropIndex(['kode_klasifikasi', 'created_at']);
            $table->dropIndex(['created_by']);
            $table->dropIndex(['retention_schedule_id']);
        });

        Schema::table('archive_borrows', function (Blueprint $table) {
            $table->dropIndex(['status', 'batas_waktu']);
            $table->dropIndex(['status', 'created_at']);
            $table->dropIndex(['peminjam_id', 'created_at']);
            $table->dropIndex(['tanggal_kembali']);
        });

        Schema::table('archive_disposals', function (Blueprint $table) {
            $table->dropIndex(['status', 'created_at']);
        });

        Schema::table('digitizations', function (Blueprint $table) {
            $table->dropIndex(['status', 'created_at']);
        });

        Schema::table('incoming_letters', function (Blueprint $table) {
            $table->dropIndex(['created_at']);
            $table->dropIndex(['kode_unit_tujuan', 'status']);
        });

        Schema::table('outgoing_letters', function (Blueprint $table) {
            $table->dropIndex(['created_at']);
            $table->dropIndex(['status', 'created_at']);
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropIndex(['module', 'created_at']);
        });

        Schema::table('archive_files', function (Blueprint $table) {
            $table->dropIndex(['archive_id', 'is_primary']);
        });

        Schema::table('disposition_units', function (Blueprint $table) {
            $table->dropIndex(['kode_unit']);
        });

        Schema::table('guarded_archives', function (Blueprint $table) {
            $table->dropIndex(['unit_pengolah']);
        });

        Schema::table('vital_archive_registers', function (Blueprint $table) {
            $table->dropIndex(['tgl_evaluasi_berikutnya']);
        });

        Schema::table('positions', function (Blueprint $table) {
            $table->dropIndex(['kode_unit']);
        });

        Schema::table('storage_locations', function (Blueprint $table) {
            $table->dropIndex(['ruang']);
        });
    }
};
