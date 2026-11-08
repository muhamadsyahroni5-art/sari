<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        Cache::forget(config('permission.cache.key'));

        $permissions = [
            'users.view', 'users.create', 'users.update', 'users.delete',
            'users.reset_password', 'users.activate', 'users.deactivate',
            'roles.view', 'roles.create', 'roles.update', 'roles.delete',
            'permissions.view', 'permissions.assign',
            'units.view', 'units.create', 'units.update', 'units.delete',
            'positions.view', 'positions.create', 'positions.update', 'positions.delete',
            'classifications.view', 'classifications.create', 'classifications.update', 'classifications.delete',
            'retentions.view', 'retentions.create', 'retentions.update', 'retentions.delete',
            'security_levels.view', 'security_levels.create', 'security_levels.update', 'security_levels.delete',
            'archives.view', 'archives.create', 'archives.update', 'archives.delete',
            'archives.restore', 'archives.export', 'archives.print', 'archives.download',
            'archives.verify', 'archives.approve', 'archives.reject', 'archives.change_status',
            'archives.change_security', 'archives.view_secret', 'archives.view_top_secret', 'archives.qr_verify',
            'archives.view_all',
            'archive_files.view', 'archive_files.upload', 'archive_files.download', 'archive_files.delete',
            'archive_files.versioning', 'archive_files.restore_version',
            'digitizations.view', 'digitizations.create', 'digitizations.update', 'digitizations.delete',
            'digitizations.submit', 'digitizations.verify', 'digitizations.approve', 'digitizations.reject',
            'digitizations.generate_report',
            'ocr.view', 'ocr.process', 'ocr.reprocess', 'ocr.export',
            'qc.view', 'qc.create', 'qc.update', 'qc.approve', 'qc.reject',
            'incoming_letters.view', 'incoming_letters.create', 'incoming_letters.update', 'incoming_letters.delete',
            'incoming_letters.verify', 'incoming_letters.disposition', 'incoming_letters.download', 'incoming_letters.export',
            'outgoing_letters.view', 'outgoing_letters.create', 'outgoing_letters.update', 'outgoing_letters.delete',
            'outgoing_letters.review', 'outgoing_letters.approve', 'outgoing_letters.sign', 'outgoing_letters.send', 'outgoing_letters.export',
            'dispositions.view', 'dispositions.create', 'dispositions.update', 'dispositions.complete', 'dispositions.cancel',
            'borrows.view', 'borrows.request', 'borrows.approve', 'borrows.reject', 'borrows.return', 'borrows.delete', 'borrows.export',
            'disposals.view', 'disposals.create', 'disposals.update', 'disposals.submit', 'disposals.review', 'disposals.approve',
            'disposals.reject', 'disposals.destroy', 'disposals.transfer', 'disposals.generate_report',
            'reports.view', 'reports.export_pdf', 'reports.export_excel', 'reports.print',
            'dashboard.view', 'dashboard.analytics', 'dashboard.executive',
            'audit_logs.view', 'audit_logs.export', 'audit_logs.print',
            'notifications.view', 'notifications.send', 'notifications.delete',
            'settings.view', 'settings.update', 'settings.backup', 'settings.restore', 'settings.storage', 'settings.search',
            'tags.view', 'tags.create', 'tags.update', 'tags.delete',
            'storage_locations.view', 'storage_locations.create', 'storage_locations.update', 'storage_locations.delete',
            'vital_archives.view', 'vital_archives.create', 'vital_archives.update', 'vital_archives.delete',
            'vital_archives.verify', 'vital_archives.evaluate', 'vital_archives.protection', 'vital_archives.recovery',
            'vital_archives.export',
            'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update', 'guarded_archives.delete',
            'guarded_archives.filed', 'guarded_archives.report', 'guarded_archives.submit',
            'guarded_archives.export',
            'monitoring.view',
            'login_history.view',
        ];

        $now = now();
        $guardName = 'web';

        $permissionIds = [];
        foreach ($permissions as $name) {
            DB::table('permissions')->insertOrIgnore([
                'name' => $name,
                'guard_name' => $guardName,
                'group' => explode('.', $name)[0],
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $permissionIds[$name] = DB::table('permissions')
                ->where('name', $name)
                ->where('guard_name', $guardName)
                ->value('id');
        }

        $unitHeadPermissions = [
            'units.view', 'positions.view',
            'classifications.view', 'retentions.view', 'security_levels.view',
            'tags.view', 'storage_locations.view',
            'archives.view', 'archives.verify', 'archives.approve', 'archives.reject', 'archives.download',
            'archive_files.view', 'archive_files.download',
            'dashboard.view',
            'notifications.view',
        ];

        $roles = [
            'super_admin' => $permissions,
            'admin_arsip' => [
                'units.view', 'units.create', 'units.update', 'units.delete',
                'positions.view', 'positions.create', 'positions.update', 'positions.delete',
                'classifications.view', 'classifications.create', 'classifications.update', 'classifications.delete',
                'retentions.view', 'retentions.create', 'retentions.update', 'retentions.delete',
                'security_levels.view', 'security_levels.create', 'security_levels.update', 'security_levels.delete',
                'archives.view', 'archives.create', 'archives.update', 'archives.delete',
                'archives.restore', 'archives.export', 'archives.download',
                'archives.verify', 'archives.approve', 'archives.reject', 'archives.change_status',
                'archives.change_security', 'archives.view_secret',
                'archives.view_all',
                'archive_files.view', 'archive_files.upload', 'archive_files.download', 'archive_files.delete',
                'archive_files.versioning', 'archive_files.restore_version',
                'digitizations.view', 'digitizations.create', 'digitizations.update', 'digitizations.delete',
                'digitizations.submit', 'digitizations.verify', 'digitizations.approve', 'digitizations.reject',
                'digitizations.generate_report',
                'ocr.view', 'ocr.process', 'ocr.reprocess', 'ocr.export',
                'qc.view', 'qc.create', 'qc.update', 'qc.approve', 'qc.reject',
                'incoming_letters.view', 'incoming_letters.create', 'incoming_letters.update', 'incoming_letters.delete',
                'incoming_letters.verify', 'incoming_letters.disposition', 'incoming_letters.download', 'incoming_letters.export',
                'outgoing_letters.view', 'outgoing_letters.create', 'outgoing_letters.update', 'outgoing_letters.delete',
                'outgoing_letters.review', 'outgoing_letters.export',
                'dispositions.view', 'dispositions.create', 'dispositions.update', 'dispositions.complete',
                'borrows.view', 'borrows.request', 'borrows.approve', 'borrows.reject', 'borrows.return', 'borrows.delete', 'borrows.export',
                'disposals.view', 'disposals.create', 'disposals.update', 'disposals.submit', 'disposals.approve',
                'disposals.reject', 'disposals.generate_report',
                'reports.view', 'reports.export_pdf', 'reports.export_excel', 'reports.print',
                'dashboard.view', 'dashboard.analytics',
                'audit_logs.view', 'audit_logs.export',
                'notifications.view', 'notifications.send',
                'vital_archives.view', 'vital_archives.create', 'vital_archives.update',
                'vital_archives.verify', 'vital_archives.evaluate', 'vital_archives.protection', 'vital_archives.recovery',
                'vital_archives.export',
                'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update',
                'guarded_archives.filed', 'guarded_archives.report', 'guarded_archives.submit',
                'guarded_archives.export',
                'tags.view', 'tags.create', 'tags.update', 'tags.delete',
                'storage_locations.view', 'storage_locations.create', 'storage_locations.update', 'storage_locations.delete',
                'monitoring.view',
                'login_history.view',
            ],
            'pimpinan' => [
                'units.view', 'positions.view',
                'classifications.view', 'retentions.view', 'security_levels.view',
                'tags.view', 'storage_locations.view',
                'archives.view', 'archives.export', 'archives.download', 'archives.approve', 'archives.reject', 'archives.view_secret', 'archives.view_top_secret', 'archives.qr_verify',
                'archives.view_all',
                'archive_files.view', 'archive_files.download',
                'digitizations.view', 'digitizations.approve', 'digitizations.reject',
                'incoming_letters.view', 'incoming_letters.download', 'incoming_letters.disposition',
                'outgoing_letters.view', 'outgoing_letters.approve', 'outgoing_letters.sign', 'outgoing_letters.export',
                'dispositions.view', 'dispositions.create', 'dispositions.update', 'dispositions.complete',
                'vital_archives.view', 'vital_archives.verify', 'vital_archives.evaluate',
                'guarded_archives.view', 'guarded_archives.submit',
                'borrows.view', 'borrows.approve', 'borrows.reject', 'borrows.export',
                'disposals.view', 'disposals.review', 'disposals.reject',
                'reports.view', 'reports.export_pdf', 'reports.export_excel', 'reports.print',
                'dashboard.view', 'dashboard.executive',
                'audit_logs.view',
                'notifications.view',
            ],
            'kepala_seksi' => $unitHeadPermissions,
            'kepala_sub_bagian' => $unitHeadPermissions,
            'petugas_surat' => [
                'incoming_letters.view', 'incoming_letters.create', 'incoming_letters.update', 'incoming_letters.download',
                'incoming_letters.verify', 'incoming_letters.disposition', 'incoming_letters.export',
                'outgoing_letters.view', 'outgoing_letters.create', 'outgoing_letters.update', 'outgoing_letters.send', 'outgoing_letters.export',
                'dispositions.view', 'dispositions.create', 'dispositions.update', 'dispositions.complete',
                'dashboard.view',
                'notifications.view',
            ],
            'petugas_pengolah' => [
                'units.view', 'positions.view',
                'classifications.view', 'retentions.view', 'security_levels.view',
                'tags.view', 'storage_locations.view',
                'archives.view', 'archives.create', 'archives.update', 'archives.download', 'archives.restore',
                'archive_files.view', 'archive_files.upload', 'archive_files.download', 'archive_files.versioning', 'archive_files.restore_version',
                'digitizations.view', 'digitizations.create', 'digitizations.update', 'digitizations.submit',
                'ocr.view',
                'qc.view', 'qc.create', 'qc.update',
                'incoming_letters.view', 'incoming_letters.create', 'incoming_letters.update', 'incoming_letters.download',
                'outgoing_letters.view', 'outgoing_letters.create', 'outgoing_letters.update',
                'dispositions.view',
                'borrows.view', 'borrows.request', 'borrows.return', 'borrows.export',
                'disposals.view', 'disposals.create', 'disposals.update', 'disposals.submit',
                'vital_archives.view', 'vital_archives.create', 'vital_archives.update', 'vital_archives.protection', 'vital_archives.recovery',
                'guarded_archives.view', 'guarded_archives.create', 'guarded_archives.update', 'guarded_archives.filed', 'guarded_archives.report',
                'reports.view',
                'dashboard.view',
                'notifications.view',
            ],
        ];

        foreach ($roles as $roleName => $rolePermissions) {
            DB::table('roles')->insertOrIgnore([
                'name' => $roleName,
                'guard_name' => $guardName,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $roleId = DB::table('roles')
                ->where('name', $roleName)
                ->where('guard_name', $guardName)
                ->value('id');

            foreach ($rolePermissions as $permName) {
                if (isset($permissionIds[$permName])) {
                    DB::table('role_has_permissions')->insertOrIgnore([
                        'permission_id' => $permissionIds[$permName],
                        'role_id' => $roleId,
                    ]);
                }
            }
        }

        Cache::forget(config('permission.cache.key'));
    }
}
