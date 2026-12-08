<?php

use App\Http\Controllers\Admin\AgendaController;
use App\Http\Controllers\Admin\ArchiveBerkasController;
use App\Http\Controllers\Admin\ArchiveController;
use App\Http\Controllers\Admin\ArchiveFileController;
use App\Http\Controllers\Admin\ArchiveTransferController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\BorrowController;
use App\Http\Controllers\Admin\ClassificationController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DigitizationController;
use App\Http\Controllers\Admin\DisposalController;
use App\Http\Controllers\Admin\DispositionController;
use App\Http\Controllers\Admin\GuardedArchiveController;
use App\Http\Controllers\Admin\IncomingLetterController;
use App\Http\Controllers\Admin\LoginHistoryController;
use App\Http\Controllers\Admin\MonitoringController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\OcrResultController;
use App\Http\Controllers\Admin\OutgoingLetterController;
use App\Http\Controllers\Admin\PositionController;
use App\Http\Controllers\Admin\ProfileController as AdminProfileController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ReportManageController;
use App\Http\Controllers\Admin\RetentionScheduleController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\SecurityLevelController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\StorageLocationController;
use App\Http\Controllers\Admin\SuratDashboardController;
use App\Http\Controllers\Admin\TagController;
use App\Http\Controllers\Admin\UnitController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\VitalArchiveController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use Illuminate\Support\Facades\Route;

Route::get('arsip/{archive:nomor_arsip}', [ArchiveController::class, 'publicShow'])->name('public.archives.show');

Route::middleware('guest')->group(function () {
    Route::get('/', [AuthenticatedSessionController::class, 'create'])->name('login');
});

Route::middleware(['auth'])->group(function () {
    Route::redirect('dashboard', '/admin/dashboard')->name('dashboard');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'role_or_permission:super_admin|admin_arsip|pimpinan|petugas_pengolah|dashboard.view|archives.view|digitizations.view|incoming_letters.view|outgoing_letters.view|dispositions.view|borrows.view|disposals.view|audit_logs.view|reports.view|units.view|positions.view|classifications.view|retentions.view|security_levels.view|storage_locations.view|tags.view|vital_archives.view|guarded_archives.view|notifications.view|users.view|roles.view|settings.view|archive_files.view|ocr.view|qc.view|monitoring.view|login_history.view'])->group(function () {

    // Dashboard — all roles
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard.index');
    Route::get('dashboard/pimpinan', [DashboardController::class, 'pimpinan'])->name('dashboard.pimpinan');
    Route::get('dashboard/arsip', [DashboardController::class, 'arsip'])->name('dashboard.arsip');
    Route::get('dashboard/surat', [SuratDashboardController::class, 'index'])->name('dashboard.surat');

    // Profile — all roles
    Route::get('profile', [AdminProfileController::class, 'index'])->name('profile.index');
    Route::post('profile', [AdminProfileController::class, 'update'])->name('profile.update');
    Route::post('profile/password', [AdminProfileController::class, 'updatePassword'])->name('profile.password');
    Route::post('profile/photo', [AdminProfileController::class, 'updatePhoto'])->name('profile.photo');
    Route::delete('profile/photo', [AdminProfileController::class, 'deletePhoto'])->name('profile.photo.destroy');

    // Master Data: Unit Kerja
    Route::get('units', [UnitController::class, 'index'])->name('units.index');
    Route::get('units/create', [UnitController::class, 'create'])->name('units.create');
    Route::post('units', [UnitController::class, 'store'])->name('units.store');
    Route::get('units/{unit}', [UnitController::class, 'show'])->name('units.show');
    Route::get('units/{unit}/edit', [UnitController::class, 'edit'])->name('units.edit');
    Route::put('units/{unit}', [UnitController::class, 'update'])->name('units.update');
    Route::delete('units/{unit}', [UnitController::class, 'destroy'])->name('units.destroy');

    // Master Data: Jabatan
    Route::get('positions', [PositionController::class, 'index'])->name('positions.index');
    Route::get('positions/create', [PositionController::class, 'create'])->name('positions.create');
    Route::post('positions', [PositionController::class, 'store'])->name('positions.store');
    Route::get('positions/{position}', [PositionController::class, 'show'])->name('positions.show');
    Route::get('positions/{position}/edit', [PositionController::class, 'edit'])->name('positions.edit');
    Route::put('positions/{position}', [PositionController::class, 'update'])->name('positions.update');
    Route::delete('positions/{position}', [PositionController::class, 'destroy'])->name('positions.destroy');

    // Master Data: Klasifikasi
    Route::get('classifications', [ClassificationController::class, 'index'])->name('classifications.index');
    Route::get('classifications/create', [ClassificationController::class, 'create'])->name('classifications.create');
    Route::post('classifications', [ClassificationController::class, 'store'])->name('classifications.store');
    Route::get('classifications/{classification}', [ClassificationController::class, 'show'])->name('classifications.show');
    Route::get('classifications/{classification}/edit', [ClassificationController::class, 'edit'])->name('classifications.edit');
    Route::put('classifications/{classification}', [ClassificationController::class, 'update'])->name('classifications.update');
    Route::delete('classifications/{classification}', [ClassificationController::class, 'destroy'])->name('classifications.destroy');

    // Master Data: JRA
    Route::get('retentions', [RetentionScheduleController::class, 'index'])->name('retentions.index');
    Route::get('retentions/create', [RetentionScheduleController::class, 'create'])->name('retentions.create');
    Route::post('retentions', [RetentionScheduleController::class, 'store'])->name('retentions.store');
    Route::get('retentions/import', [RetentionScheduleController::class, 'import'])->name('retentions.import');
    Route::post('retentions/import/preview', [RetentionScheduleController::class, 'previewImport'])->name('retentions.import.preview');
    Route::post('retentions/import/process', [RetentionScheduleController::class, 'processImport'])->name('retentions.import.process');
    Route::get('retentions/template/download', [RetentionScheduleController::class, 'downloadTemplate'])->name('retentions.template.download');
    Route::get('retentions/{retention}', [RetentionScheduleController::class, 'show'])->name('retentions.show');
    Route::get('retentions/{retention}/edit', [RetentionScheduleController::class, 'edit'])->name('retentions.edit');
    Route::put('retentions/{retention}', [RetentionScheduleController::class, 'update'])->name('retentions.update');
    Route::delete('retentions/{retention}', [RetentionScheduleController::class, 'destroy'])->name('retentions.destroy');

    // Master Data: SKKA
    Route::get('security-levels', [SecurityLevelController::class, 'index'])->name('security-levels.index');
    Route::get('security-levels/create', [SecurityLevelController::class, 'create'])->name('security-levels.create');
    Route::post('security-levels', [SecurityLevelController::class, 'store'])->name('security-levels.store');
    Route::get('security-levels/{securityLevel}', [SecurityLevelController::class, 'show'])->name('security-levels.show');
    Route::get('security-levels/{securityLevel}/edit', [SecurityLevelController::class, 'edit'])->name('security-levels.edit');
    Route::put('security-levels/{securityLevel}', [SecurityLevelController::class, 'update'])->name('security-levels.update');
    Route::delete('security-levels/{securityLevel}', [SecurityLevelController::class, 'destroy'])->name('security-levels.destroy');

    // Arsip Dinamis — all roles
    Route::get('archives', [ArchiveController::class, 'index'])->name('archives.index');
    Route::get('archives/create', [ArchiveController::class, 'create'])->name('archives.create');
    Route::post('archives', [ArchiveController::class, 'store'])->name('archives.store');
    Route::get('archives/generate-number', [ArchiveController::class, 'generateNumber'])->name('archives.generate-number');
    Route::get('archives/aktif', [ArchiveController::class, 'aktif'])->name('archives.aktif');
    Route::get('archives/inaktif', [ArchiveController::class, 'inaktif'])->name('archives.inaktif');
    Route::get('archives/export', [ArchiveController::class, 'exportExcel'])->name('archives.export-excel');
    Route::get('archives/{status}/cetak', [ArchiveController::class, 'cetakDaftar'])->whereIn('status', ['semua', 'aktif', 'inaktif'])->name('archives.cetak-daftar');
    Route::get('archives/{archive}', [ArchiveController::class, 'show'])->name('archives.show');
    Route::get('archives/{archive}/edit', [ArchiveController::class, 'edit'])->name('archives.edit');
    Route::put('archives/{archive}', [ArchiveController::class, 'update'])->name('archives.update');
    Route::delete('archives/{archive}', [ArchiveController::class, 'destroy'])->name('archives.destroy');
    Route::post('archives/{archive}/verify', [ArchiveController::class, 'verify'])->name('archives.verify');
    Route::post('archives/{archive}/berkas', [ArchiveController::class, 'attachBerkas'])->name('archives.attach-berkas');
    Route::post('archives/{archive}/approve', [ArchiveController::class, 'approve'])->name('archives.approve');
    Route::post('archives/{archive}/reject', [ArchiveController::class, 'reject'])->name('archives.reject');
    Route::get('archives/{archive}/download', [ArchiveController::class, 'download'])->name('archives.download');
    Route::post('archives/{archive}/change-status/{status}', [ArchiveController::class, 'changeStatus'])->name('archives.change-status');
    Route::get('archives/{archive}/qr-data', [ArchiveController::class, 'qrData'])->name('archives.qr-data');
    Route::post('archives/{archive}/generate-qr', [ArchiveController::class, 'generateQr'])->name('archives.generate-qr');
    Route::get('archives/{archive}/export-pdf', [ArchiveController::class, 'exportPdf'])->name('archives.export-pdf');

    // Pemberkasan Arsip — Berkas + Isi Berkas
    Route::get('berkas/items', [ArchiveBerkasController::class, 'itemsIndex'])->name('berkas.items.index');
    Route::get('berkas/cetak', [ArchiveBerkasController::class, 'cetak'])->name('berkas.cetak');
    Route::get('berkas/export', [ArchiveBerkasController::class, 'exportBerkas'])->name('berkas.export');
    Route::get('berkas', [ArchiveBerkasController::class, 'index'])->name('berkas.index');
    Route::get('berkas/create', [ArchiveBerkasController::class, 'create'])->name('berkas.create');
    Route::post('berkas', [ArchiveBerkasController::class, 'store'])->name('berkas.store');
    Route::get('berkas/{berkas}', [ArchiveBerkasController::class, 'show'])->name('berkas.show');
    Route::get('berkas/{berkas}/cetak-isi', [ArchiveBerkasController::class, 'cetakIsi'])->name('berkas.cetak-isi');
    Route::get('berkas/{berkas}/export-isi', [ArchiveBerkasController::class, 'exportIsi'])->name('berkas.export-isi');
    Route::get('berkas/{berkas}/label', [ArchiveBerkasController::class, 'cetakLabel'])->name('berkas.label');
    Route::get('berkas/{berkas}/edit', [ArchiveBerkasController::class, 'edit'])->name('berkas.edit');
    Route::put('berkas/{berkas}', [ArchiveBerkasController::class, 'update'])->name('berkas.update');
    Route::delete('berkas/{berkas}', [ArchiveBerkasController::class, 'destroy'])->name('berkas.destroy');
    Route::post('berkas/{berkas}/items', [ArchiveBerkasController::class, 'storeItem'])->name('berkas.items.store');
    Route::delete('berkas/{berkas}/items/{archive}', [ArchiveBerkasController::class, 'destroyItem'])->name('berkas.items.destroy');

    // Pemindahan Arsip Inaktif
    Route::get('inaktif-transfers', [ArchiveTransferController::class, 'index'])->name('transfers.index');
    Route::get('inaktif-transfers/create', [ArchiveTransferController::class, 'create'])->name('transfers.create');
    Route::post('inaktif-transfers', [ArchiveTransferController::class, 'store'])->name('transfers.store');
    Route::get('inaktif-transfers/{transfer}', [ArchiveTransferController::class, 'show'])->name('transfers.show');
    Route::get('inaktif-transfers/{transfer}/cetak', [ArchiveTransferController::class, 'cetak'])->name('transfers.cetak');
    Route::post('inaktif-transfers/{transfer}/submit', [ArchiveTransferController::class, 'submit'])->name('transfers.submit');
    Route::post('inaktif-transfers/{transfer}/verify', [ArchiveTransferController::class, 'verify'])->name('transfers.verify');
    Route::post('inaktif-transfers/{transfer}/approve', [ArchiveTransferController::class, 'approve'])->name('transfers.approve');
    Route::post('inaktif-transfers/{transfer}/reject', [ArchiveTransferController::class, 'reject'])->name('transfers.reject');
    Route::post('inaktif-transfers/{transfer}/complete', [ArchiveTransferController::class, 'complete'])->name('transfers.complete');

    // Alih Media — all roles
    Route::get('digitizations', [DigitizationController::class, 'index'])->name('digitizations.index');
    Route::get('digitizations/create', [DigitizationController::class, 'create'])->name('digitizations.create');
    Route::post('digitizations', [DigitizationController::class, 'store'])->name('digitizations.store');
    Route::get('digitizations/{digitization}', [DigitizationController::class, 'show'])->name('digitizations.show');
    Route::get('digitizations/{digitization}/edit', [DigitizationController::class, 'edit'])->name('digitizations.edit');
    Route::put('digitizations/{digitization}', [DigitizationController::class, 'update'])->name('digitizations.update');
    Route::post('digitizations/{digitization}/verify', [DigitizationController::class, 'verify'])->name('digitizations.verify');
    Route::post('digitizations/{digitization}/approve', [DigitizationController::class, 'approve'])->name('digitizations.approve');
    Route::post('digitizations/{digitization}/reject', [DigitizationController::class, 'reject'])->name('digitizations.reject');
    Route::post('digitizations/{digitization}/scan', [DigitizationController::class, 'scan'])->name('digitizations.scan');
    Route::post('digitizations/{digitization}/ocr', [DigitizationController::class, 'ocr'])->name('digitizations.ocr');
    Route::get('digitizations/{digitization}/qc', [DigitizationController::class, 'qc'])->name('digitizations.qc');
    Route::post('digitizations/{digitization}/qc-approve', [DigitizationController::class, 'qcApprove'])->name('digitizations.qc-approve');
    Route::post('digitizations/{digitization}/qc-reject', [DigitizationController::class, 'qcReject'])->name('digitizations.qc-reject');
    Route::get('digitizations/{digitization}/report', [DigitizationController::class, 'generateReport'])->name('digitizations.report');
    Route::get('digitizations/{digitization}/berita-acara', [DigitizationController::class, 'cetakBeritaAcara'])->name('digitizations.berita-acara');
    Route::delete('digitizations/{digitization}', [DigitizationController::class, 'destroy'])->name('digitizations.destroy');

    // Buku Agenda Surat Masuk / Keluar — all roles
    Route::get('agenda/surat-masuk', [AgendaController::class, 'incoming'])->name('agenda.incoming');
    Route::get('agenda/surat-keluar', [AgendaController::class, 'outgoing'])->name('agenda.outgoing');
    Route::get('agenda/surat-masuk/export/pdf', [AgendaController::class, 'exportPdfIncoming'])->name('agenda.incoming.export.pdf');
    Route::get('agenda/surat-keluar/export/pdf', [AgendaController::class, 'exportPdfOutgoing'])->name('agenda.outgoing.export.pdf');

    // Surat Masuk — all roles
    Route::get('incoming-letters', [IncomingLetterController::class, 'index'])->name('incoming-letters.index');
    Route::get('incoming-letters/create', [IncomingLetterController::class, 'create'])->name('incoming-letters.create');
    Route::post('incoming-letters', [IncomingLetterController::class, 'store'])->name('incoming-letters.store');
    Route::get('incoming-letters/export/pdf', [IncomingLetterController::class, 'exportPdf'])->name('incoming-letters.export.pdf');
    Route::get('incoming-letters/export/excel', [IncomingLetterController::class, 'exportExcel'])->name('incoming-letters.export.excel');
    Route::get('incoming-letters/{incomingLetter}', [IncomingLetterController::class, 'show'])->name('incoming-letters.show');
    Route::get('incoming-letters/{incomingLetter}/edit', [IncomingLetterController::class, 'edit'])->name('incoming-letters.edit');
    Route::put('incoming-letters/{incomingLetter}', [IncomingLetterController::class, 'update'])->name('incoming-letters.update');
    Route::delete('incoming-letters/{incomingLetter}', [IncomingLetterController::class, 'destroy'])->name('incoming-letters.destroy');
    Route::post('incoming-letters/{incomingLetter}/verify', [IncomingLetterController::class, 'verify'])->name('incoming-letters.verify');
    Route::post('incoming-letters/{incomingLetter}/archive', [IncomingLetterController::class, 'archive'])->name('incoming-letters.archive');
    Route::get('incoming-letters/{incomingLetter}/receipt', [IncomingLetterController::class, 'exportReceipt'])->name('incoming-letters.receipt');
    Route::get('incoming-letters/{incomingLetter}/disposisi/cetak', [IncomingLetterController::class, 'exportDisposisi'])->name('incoming-letters.disposisi.cetak');
    Route::post('incoming-letters/{incomingLetter}/dispositions', [IncomingLetterController::class, 'storeDisposition'])->name('incoming-letters.dispositions.store');
    Route::post('incoming-letters/{incomingLetter}/files', [IncomingLetterController::class, 'storeFile'])->name('incoming-letters.files.store');
    Route::get('incoming-letters/{incomingLetter}/files/{file}/download', [IncomingLetterController::class, 'downloadFile'])->name('incoming-letters.files.download');
    Route::get('incoming-letters/{incomingLetter}/files/{file}/preview', [IncomingLetterController::class, 'previewFile'])->name('incoming-letters.files.preview');

    // Surat Keluar — all roles
    Route::get('outgoing-letters', [OutgoingLetterController::class, 'index'])->name('outgoing-letters.index');
    Route::get('outgoing-letters/create', [OutgoingLetterController::class, 'create'])->name('outgoing-letters.create');
    Route::post('outgoing-letters', [OutgoingLetterController::class, 'store'])->name('outgoing-letters.store');
    Route::get('outgoing-letters/export/pdf', [OutgoingLetterController::class, 'exportPdf'])->name('outgoing-letters.export.pdf');
    Route::get('outgoing-letters/export/excel', [OutgoingLetterController::class, 'exportExcel'])->name('outgoing-letters.export.excel');
    Route::get('outgoing-letters/{outgoingLetter}', [OutgoingLetterController::class, 'show'])->name('outgoing-letters.show');
    Route::get('outgoing-letters/{outgoingLetter}/edit', [OutgoingLetterController::class, 'edit'])->name('outgoing-letters.edit');
    Route::match(['put', 'post'], 'outgoing-letters/{outgoingLetter}', [OutgoingLetterController::class, 'update'])->name('outgoing-letters.update');
    Route::delete('outgoing-letters/{outgoingLetter}', [OutgoingLetterController::class, 'destroy'])->name('outgoing-letters.destroy');
    Route::post('outgoing-letters/{outgoingLetter}/review', [OutgoingLetterController::class, 'review'])->name('outgoing-letters.review');
    Route::post('outgoing-letters/{outgoingLetter}/approve', [OutgoingLetterController::class, 'approve'])->name('outgoing-letters.approve');
    Route::post('outgoing-letters/{outgoingLetter}/sign', [OutgoingLetterController::class, 'sign'])->name('outgoing-letters.sign');
    Route::post('outgoing-letters/{outgoingLetter}/send', [OutgoingLetterController::class, 'send'])->name('outgoing-letters.send');
    Route::post('outgoing-letters/{outgoingLetter}/archive', [OutgoingLetterController::class, 'archive'])->name('outgoing-letters.archive');
    Route::post('outgoing-letters/{outgoingLetter}/files', [OutgoingLetterController::class, 'storeFile'])->name('outgoing-letters.files.store');
    Route::get('outgoing-letters/{outgoingLetter}/files/{file}/download', [OutgoingLetterController::class, 'downloadFile'])->name('outgoing-letters.files.download');
    Route::get('outgoing-letters/{outgoingLetter}/files/{file}/preview', [OutgoingLetterController::class, 'previewFile'])->name('outgoing-letters.files.preview');

    // Disposisi — all roles
    Route::get('dispositions', [DispositionController::class, 'index'])->name('dispositions.index');
    Route::get('dispositions/create', [DispositionController::class, 'create'])->name('dispositions.create');
    Route::post('dispositions', [DispositionController::class, 'store'])->name('dispositions.store');
    Route::get('dispositions/{disposition}', [DispositionController::class, 'show'])->name('dispositions.show');
    Route::post('dispositions/{disposition}/complete', [DispositionController::class, 'complete'])->name('dispositions.complete');
    Route::get('dispositions/{disposition}/edit', [DispositionController::class, 'edit'])->name('dispositions.edit');
    Route::put('dispositions/{disposition}', [DispositionController::class, 'update'])->name('dispositions.update');
    Route::post('dispositions/{disposition}/cancel', [DispositionController::class, 'cancel'])->name('dispositions.cancel');
    Route::get('dispositions/{disposition}/download-lampiran', [DispositionController::class, 'downloadLampiran'])->name('dispositions.download-lampiran');

    // Peminjaman — all roles
    Route::get('borrows', [BorrowController::class, 'index'])->name('borrows.index');
    Route::get('borrows/create', [BorrowController::class, 'create'])->name('borrows.create');
    Route::post('borrows', [BorrowController::class, 'store'])->name('borrows.store');
    Route::get('borrows/export/pdf', [BorrowController::class, 'exportPdf'])->name('borrows.export-pdf');
    Route::post('borrows/bulk/approve', [BorrowController::class, 'bulkApprove'])->name('borrows.bulk-approve');
    Route::post('borrows/bulk/reject', [BorrowController::class, 'bulkReject'])->name('borrows.bulk-reject');
    Route::get('borrows/{archiveBorrow}', [BorrowController::class, 'show'])->name('borrows.show');
    Route::get('borrows/{archiveBorrow}/edit', [BorrowController::class, 'edit'])->name('borrows.edit');
    Route::put('borrows/{archiveBorrow}', [BorrowController::class, 'update'])->name('borrows.update');
    Route::delete('borrows/{archiveBorrow}', [BorrowController::class, 'destroy'])->name('borrows.destroy');
    Route::post('borrows/{archiveBorrow}/approve', [BorrowController::class, 'approve'])->name('borrows.approve');
    Route::post('borrows/{archiveBorrow}/take', [BorrowController::class, 'take'])->name('borrows.take');
    Route::post('borrows/{archiveBorrow}/reject', [BorrowController::class, 'reject'])->name('borrows.reject');
    Route::post('borrows/{archiveBorrow}/accept-rejection', [BorrowController::class, 'acceptRejection'])->name('borrows.accept-rejection');
    Route::post('borrows/{archiveBorrow}/return', [BorrowController::class, 'return'])->name('borrows.return');
    Route::post('borrows/{archiveBorrow}/upload-bukti', [BorrowController::class, 'uploadBukti'])->name('borrows.upload-bukti');
    Route::get('borrows/{archiveBorrow}/print-letter', [BorrowController::class, 'printLetter'])->name('borrows.print-letter');

    // Penyusutan — super_admin, admin_arsip, pimpinan, petugas_pengolah
    Route::middleware('role_or_permission:super_admin|admin_arsip|pimpinan|petugas_pengolah')->group(function () {
        Route::get('disposals', [DisposalController::class, 'index'])->name('disposals.index');
        Route::get('disposals/create', [DisposalController::class, 'create'])->name('disposals.create');
        Route::get('disposals/{archiveDisposal}', [DisposalController::class, 'show'])->name('disposals.show');
        Route::post('disposals', [DisposalController::class, 'store'])->name('disposals.store');
        Route::post('disposals/{archiveDisposal}/submit', [DisposalController::class, 'submit'])->name('disposals.submit');
        Route::post('disposals/{archiveDisposal}/review', [DisposalController::class, 'review'])->name('disposals.review');
        Route::post('disposals/{archiveDisposal}/approve', [DisposalController::class, 'approve'])->name('disposals.approve');
        Route::post('disposals/{archiveDisposal}/reject', [DisposalController::class, 'reject'])->name('disposals.reject');
        Route::post('disposals/{archiveDisposal}/destroy', [DisposalController::class, 'destroy'])->name('disposals.destroy');
        Route::post('disposals/{archiveDisposal}/transfer', [DisposalController::class, 'transfer'])->name('disposals.transfer');
        Route::get('disposals/{archiveDisposal}/cetak-berita-acara', [DisposalController::class, 'cetakBeritaAcara'])->name('disposals.cetak-berita-acara');
    });

    // Laporan — all roles
    Route::post('reports/export-pdf', [ReportController::class, 'exportPdf'])->name('reports.export-pdf');
    Route::get('reports/export-pdf/download', [ReportController::class, 'exportPdf'])->name('reports.export-pdf.download');
    Route::post('reports/export-excel', [ReportController::class, 'exportExcel'])->name('reports.export-excel');
    Route::get('reports/export-excel/download', [ReportController::class, 'exportExcel'])->name('reports.export-excel.download');

    // Report Management — all roles
    Route::get('reports', [ReportManageController::class, 'index'])->name('reports.index');
    Route::get('reports/generate', [ReportManageController::class, 'generate'])->name('reports.generate');

    Route::get('reports/saved', [ReportManageController::class, 'saved'])->name('reports.saved');
    Route::get('reports/saved/{savedReport}', [ReportManageController::class, 'savedShow'])->name('reports.saved.show');
    Route::delete('reports/saved/{savedReport}', [ReportManageController::class, 'savedDestroy'])->name('reports.saved.destroy');
    Route::get('reports/saved/{savedReport}/download', [ReportManageController::class, 'download'])->name('reports.saved.download');

    Route::get('reports/schedules', [ReportManageController::class, 'schedules'])->name('reports.schedules');
    Route::post('reports/schedules', [ReportManageController::class, 'schedulesStore'])->name('reports.schedules.store');
    Route::put('reports/schedules/{reportSchedule}', [ReportManageController::class, 'schedulesUpdate'])->name('reports.schedules.update');
    Route::post('reports/schedules/{reportSchedule}/toggle', [ReportManageController::class, 'schedulesToggle'])->name('reports.schedules.toggle');
    Route::delete('reports/schedules/{reportSchedule}', [ReportManageController::class, 'schedulesDestroy'])->name('reports.schedules.destroy');

    Route::get('reports/templates', [ReportManageController::class, 'templates'])->name('reports.templates');
    Route::post('reports/templates', [ReportManageController::class, 'templatesStore'])->name('reports.templates.store');
    Route::put('reports/templates/{reportTemplate}', [ReportManageController::class, 'templatesUpdate'])->name('reports.templates.update');
    Route::delete('reports/templates/{reportTemplate}', [ReportManageController::class, 'templatesDestroy'])->name('reports.templates.destroy');

    // Audit Trail — super_admin, admin_arsip, pimpinan
    Route::middleware('role_or_permission:super_admin|admin_arsip|pimpinan|audit_logs.view')->group(function () {
        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
        Route::get('audit-logs/export', [AuditLogController::class, 'export'])->name('audit-logs.export');
    });

    // Audit Trail Delete — super_admin only
    Route::middleware('role_or_permission:super_admin|audit_logs.delete')->group(function () {
        Route::delete('audit-logs/{id}', [AuditLogController::class, 'destroy'])->name('audit-logs.destroy');
        Route::post('audit-logs/bulk-destroy', [AuditLogController::class, 'bulkDestroy'])->name('audit-logs.bulk-destroy');
        Route::post('audit-logs/destroy-all', [AuditLogController::class, 'destroyAll'])->name('audit-logs.destroy-all');
    });

    // Settings — super_admin only
    Route::middleware('role_or_permission:super_admin|settings.update')->group(function () {
        Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
        Route::post('settings/update', [SettingController::class, 'update'])->name('settings.update');
        Route::post('settings/backup', [SettingController::class, 'backup'])->name('settings.backup');
        Route::post('settings/restore', [SettingController::class, 'restore'])->name('settings.restore');
        Route::delete('settings/backup/{filename}', [SettingController::class, 'deleteBackup'])->name('settings.backup.delete');
        Route::post('settings/clear-cache', [SettingController::class, 'clearCache'])->name('settings.clear-cache');
    });

    // User Management — super_admin only
    Route::middleware('role_or_permission:super_admin|users.view')->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::get('users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::get('users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::patch('users/{user}/activate', [UserController::class, 'activate'])->name('users.activate');
        Route::patch('users/{user}/deactivate', [UserController::class, 'deactivate'])->name('users.deactivate');
        Route::patch('users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    });

    // Role Management — super_admin only
    Route::middleware('role_or_permission:super_admin|roles.view')->group(function () {
        Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
        Route::get('roles/create', [RoleController::class, 'create'])->name('roles.create');
        Route::post('roles', [RoleController::class, 'store'])->name('roles.store');
        Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
        Route::put('roles/{role}', [RoleController::class, 'update'])->name('roles.update');
        Route::delete('roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
    });

    // Arsip Vital — KMA 609/2024
    Route::middleware('role_or_permission:super_admin|admin_arsip|pimpinan|petugas_pengolah|vital_archives.view')->group(function () {
        Route::get('vital-archives', [VitalArchiveController::class, 'index'])->name('vital-archives.index');
        Route::get('vital-archives/create', [VitalArchiveController::class, 'create'])->name('vital-archives.create');
        Route::match(['GET', 'POST'], 'vital-archives/export/pdf', [VitalArchiveController::class, 'exportPdf'])->name('vital-archives.export-pdf');
        Route::get('vital-archives/export/excel', [VitalArchiveController::class, 'exportExcel'])->name('vital-archives.export-excel');
        Route::middleware('role_or_permission:super_admin|admin_arsip')->group(function () {
            Route::get('vital-archives/edit-requests', [VitalArchiveController::class, 'editRequests'])->name('vital-archives.edit-requests');
            Route::post('vital-archives/edit-requests/{editRequest}/approve', [VitalArchiveController::class, 'approveEditRequest'])->name('vital-archives.edit-requests.approve');
            Route::post('vital-archives/edit-requests/{editRequest}/reject', [VitalArchiveController::class, 'rejectEditRequest'])->name('vital-archives.edit-requests.reject');
        });
        Route::post('vital-archives/edit-requests/{editRequest}/cancel', [VitalArchiveController::class, 'cancelEditRequest'])->name('vital-archives.edit-requests.cancel');
        Route::post('vital-archives', [VitalArchiveController::class, 'store'])->name('vital-archives.store');
        Route::get('vital-archives/{vitalArchiveRegister}', [VitalArchiveController::class, 'show'])->name('vital-archives.show');
        Route::get('vital-archives/{vitalArchiveRegister}/edit', [VitalArchiveController::class, 'edit'])->name('vital-archives.edit');
        Route::put('vital-archives/{vitalArchiveRegister}', [VitalArchiveController::class, 'update'])->name('vital-archives.update');
        Route::delete('vital-archives/{vitalArchiveRegister}', [VitalArchiveController::class, 'destroy'])->name('vital-archives.destroy');
        Route::post('vital-archives/{vitalArchiveRegister}/verify', [VitalArchiveController::class, 'verify'])->name('vital-archives.verify');
        Route::post('vital-archives/{vitalArchiveRegister}/protection', [VitalArchiveController::class, 'protection'])->name('vital-archives.protection');
        Route::post('vital-archives/{vitalArchiveRegister}/recovery', [VitalArchiveController::class, 'recovery'])->name('vital-archives.recovery');
        Route::post('vital-archives/{vitalArchiveRegister}/evaluate', [VitalArchiveController::class, 'evaluate'])->name('vital-archives.evaluate');
    });

    // Arsip Terjaga — KMA 609/2024
    Route::middleware('role_or_permission:super_admin|admin_arsip|pimpinan|petugas_pengolah|guarded_archives.view')->group(function () {
        Route::get('guarded-archives', [GuardedArchiveController::class, 'index'])->name('guarded-archives.index');
        Route::get('guarded-archives/create', [GuardedArchiveController::class, 'create'])->name('guarded-archives.create');
        Route::post('guarded-archives', [GuardedArchiveController::class, 'store'])->name('guarded-archives.store');
        Route::get('guarded-archives/{guardedArchive}', [GuardedArchiveController::class, 'show'])->name('guarded-archives.show');
        Route::get('guarded-archives/{guardedArchive}/edit', [GuardedArchiveController::class, 'edit'])->name('guarded-archives.edit');
        Route::put('guarded-archives/{guardedArchive}', [GuardedArchiveController::class, 'update'])->name('guarded-archives.update');
        Route::delete('guarded-archives/{guardedArchive}', [GuardedArchiveController::class, 'destroy'])->name('guarded-archives.destroy');
        Route::post('guarded-archives/{guardedArchive}/filed', [GuardedArchiveController::class, 'filed'])->name('guarded-archives.filed');
        Route::post('guarded-archives/{guardedArchive}/report', [GuardedArchiveController::class, 'report'])->name('guarded-archives.report');
        Route::post('guarded-archives/{guardedArchive}/submit', [GuardedArchiveController::class, 'submit'])->name('guarded-archives.submit');
        Route::match(['GET', 'POST'], 'guarded-archives/export/pdf', [GuardedArchiveController::class, 'exportPdf'])->name('guarded-archives.export-pdf');
        Route::get('guarded-archives/export/excel', [GuardedArchiveController::class, 'exportExcel'])->name('guarded-archives.export-excel');
    });

    // File Arsip
    Route::post('archives/{archive}/upload', [ArchiveFileController::class, 'upload'])->name('archives.upload');
    Route::delete('archive-files/{archiveFile}', [ArchiveFileController::class, 'destroy'])->name('archive-files.destroy');
    Route::get('archive-files/{archiveFile}/download', [ArchiveFileController::class, 'download'])->name('archive-files.download');
    Route::get('archive-files/{archiveFile}/view', [ArchiveFileController::class, 'view'])->name('archive-files.view');
    Route::get('archives/{archive}/files', [ArchiveFileController::class, 'versions'])->name('archive-files.versions');
    Route::post('archive-files/{archiveFile}/restore-version', [ArchiveFileController::class, 'restoreVersion'])->name('archive-files.restore-version');

    // OCR
    Route::get('ocr-results', [OcrResultController::class, 'index'])->name('ocr-results.index');
    Route::get('ocr-results/{ocrResult}', [OcrResultController::class, 'show'])->name('ocr-results.show');
    Route::post('ocr-results/{ocrResult}/reprocess', [OcrResultController::class, 'reprocess'])->name('ocr-results.reprocess');

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('notifications/unread', [NotificationController::class, 'unread'])->name('notifications.unread');
    Route::post('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::delete('notifications/{id}', [NotificationController::class, 'destroy'])->name('notifications.destroy');
    Route::delete('notifications', [NotificationController::class, 'destroyAll'])->name('notifications.destroy-all');

    // Tags
    Route::get('tags', [TagController::class, 'index'])->name('tags.index');
    Route::get('tags/create', [TagController::class, 'create'])->name('tags.create');
    Route::post('tags', [TagController::class, 'store'])->name('tags.store');
    Route::get('tags/{archiveTag}', [TagController::class, 'show'])->name('tags.show');
    Route::get('tags/{archiveTag}/edit', [TagController::class, 'edit'])->name('tags.edit');
    Route::put('tags/{archiveTag}', [TagController::class, 'update'])->name('tags.update');
    Route::delete('tags/{archiveTag}', [TagController::class, 'destroy'])->name('tags.destroy');

    // Lokasi Penyimpanan
    Route::get('storage-locations', [StorageLocationController::class, 'index'])->name('storage-locations.index');
    Route::get('storage-locations/create', [StorageLocationController::class, 'create'])->name('storage-locations.create');
    Route::post('storage-locations', [StorageLocationController::class, 'store'])->name('storage-locations.store');
    Route::get('storage-locations/{storageLocation}', [StorageLocationController::class, 'show'])->name('storage-locations.show');
    Route::get('storage-locations/{storageLocation}/label', [StorageLocationController::class, 'label'])->name('storage-locations.label');
    Route::get('storage-locations/{storageLocation}/label/download', [StorageLocationController::class, 'downloadLabel'])->name('storage-locations.label-download');
    Route::get('storage-locations/{storageLocation}/edit', [StorageLocationController::class, 'edit'])->name('storage-locations.edit');
    Route::put('storage-locations/{storageLocation}', [StorageLocationController::class, 'update'])->name('storage-locations.update');
    Route::delete('storage-locations/{storageLocation}', [StorageLocationController::class, 'destroy'])->name('storage-locations.destroy');

    // Monitoring
    Route::middleware('role_or_permission:super_admin|admin_arsip|monitoring.view')->group(function () {
        Route::get('monitoring/activities', [MonitoringController::class, 'activities'])->name('monitoring.activities');
    });

    Route::middleware('role_or_permission:super_admin|admin_arsip|login_history.view')->group(function () {
        Route::get('monitoring/login-history', [LoginHistoryController::class, 'index'])->name('monitoring.login-history');
    });

    // Monitoring - Super Admin only
    Route::middleware('role_or_permission:super_admin')->group(function () {
        Route::delete('monitoring/activities/{id}', [MonitoringController::class, 'destroy'])->name('monitoring.activities.destroy');
        Route::post('monitoring/activities/bulk-destroy', [MonitoringController::class, 'bulkDestroy'])->name('monitoring.activities.bulk-destroy');
        Route::post('monitoring/activities/destroy-all', [MonitoringController::class, 'destroyAll'])->name('monitoring.activities.destroy-all');

        Route::delete('monitoring/login-history/{id}', [LoginHistoryController::class, 'destroy'])->name('monitoring.login-history.destroy');
        Route::post('monitoring/login-history/bulk-destroy', [LoginHistoryController::class, 'bulkDestroy'])->name('monitoring.login-history.bulk-destroy');
        Route::post('monitoring/login-history/destroy-all', [LoginHistoryController::class, 'destroyAll'])->name('monitoring.login-history.destroy-all');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
