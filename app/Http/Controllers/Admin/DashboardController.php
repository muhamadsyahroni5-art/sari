<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DigitizationStatus;
use App\Enums\DisposalStatus;
use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Archive;
use App\Models\ArchiveDisposal;
use App\Models\ArchiveFile;
use App\Models\Digitization;
use App\Models\OutgoingLetter;
use App\Services\DashboardService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardService $dashboardService,
    ) {}

    public function index()
    {
        $summary = $this->dashboardService->getExecutiveSummary();
        $archiveStats = $this->dashboardService->getArchiveStats();

        return Inertia::render('admin/dashboard/index', [
            'summary' => $summary,
            'archiveStats' => $archiveStats,
        ]);
    }

    public function pimpinan()
    {
        $summary = $this->dashboardService->getExecutiveSummary();

        $pendingDigitizations = Digitization::whereIn('status', [DigitizationStatus::Verification->value, DigitizationStatus::Qc->value])
            ->with('archive')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($d) => [
                'id' => $d->id,
                'type' => 'digitization',
                'description' => 'Digitasi: '.($d->archive?->judul_arsip ?? $d->nomor_register),
                'created_at' => $d->created_at->format('Y-m-d H:i'),
            ]);

        $pendingDisposals = ArchiveDisposal::whereIn('status', [DisposalStatus::Proposed->value, DisposalStatus::Reviewed->value])
            ->with('archive')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($d) => [
                'id' => $d->id,
                'type' => 'disposal',
                'description' => 'Penyusutan: '.($d->archive?->judul_arsip ?? $d->nomor_usul),
                'created_at' => $d->created_at->format('Y-m-d H:i'),
            ]);

        $pendingLetters = OutgoingLetter::where('status', LetterStatus::Review->value)
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($l) => [
                'id' => $l->id,
                'type' => 'outgoing_letter',
                'description' => 'Surat: '.($l->nomor_surat ?? $l->perihal ?? $l->isi_surat ?? ''),
                'created_at' => $l->created_at->format('Y-m-d H:i'),
            ]);

        $pendingApprovals = $pendingDigitizations->concat($pendingDisposals)->concat($pendingLetters);
        $recentLogs = ActivityLog::with('user')
            ->latest()
            ->take(10)
            ->get();

        $monthlyArchiveTrend = $this->dashboardService->getMonthlyArchiveTrend();
        $monthlyDigitizationTrend = $this->dashboardService->getMonthlyDigitizationTrend();
        $monthlySuratTrend = $this->dashboardService->getMonthlySuratTrend();
        $storageInfo = $this->dashboardService->getStorageInfo();
        $topUnits = $this->dashboardService->getTopUnits();
        $overdueBorrows = $this->dashboardService->getOverdueBorrows();
        $kma609Compliance = $this->dashboardService->getKma609ComplianceRate();

        return Inertia::render('admin/dashboard/pimpinan', [
            'summary' => $summary,
            'pendingApprovals' => $pendingApprovals,
            'recentLogs' => $recentLogs,
            'monthlyArchiveTrend' => $monthlyArchiveTrend,
            'monthlyDigitizationTrend' => $monthlyDigitizationTrend,
            'monthlySuratTrend' => $monthlySuratTrend,
            'storageInfo' => $storageInfo,
            'topUnits' => $topUnits,
            'overdueBorrows' => $overdueBorrows,
            'kma609Compliance' => $kma609Compliance,
        ]);
    }

    public function arsip()
    {
        $archiveStats = $this->dashboardService->getArchiveStats();
        $totalArchives = Archive::visibleForUser()->count();
        $totalFiles = ArchiveFile::distinct('archive_id')->count('archive_id');
        $storageInfo = [
            'total_archives' => $totalArchives,
            'total_files' => $totalFiles,
            'digital_percentage' => $totalArchives > 0
                ? round($totalFiles / $totalArchives * 100, 1)
                : 0,
        ];
        $recentArchives = Archive::visibleForUser()->select(['id', 'judul_arsip', 'nomor_arsip', 'status', 'tahun', 'kode_klasifikasi', 'kode_unit'])
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit'])])
            ->latest()
            ->take(10)
            ->get();

        $monthlyArchiveTrend = $this->dashboardService->getMonthlyArchiveTrend();
        $topUnits = $this->dashboardService->getTopUnits();
        $topClassifications = $this->dashboardService->getTopClassifications();
        $securityLevelDistribution = $this->dashboardService->getSecurityLevelDistribution();

        // Prioritas 2 – Manajerial
        $storageByLocation = $this->dashboardService->getStorageByLocation();
        $retentionAlerts = $this->dashboardService->getRetentionAlerts();
        $recentArchiveActivities = $this->dashboardService->getRecentArchiveActivities();

        // Prioritas 3 – Detail
        $digitalPerUnit = $this->dashboardService->getDigitalPerUnit();
        $verificationProgress = $this->dashboardService->getVerificationProgress();
        $locationDensity = $this->dashboardService->getLocationDensity();

        // KMA 609 / 2024 — Arsip Vital & Terjaga
        $vitalArchiveStats = $this->dashboardService->getVitalArchiveStats();
        $guardedArchiveStats = $this->dashboardService->getGuardedArchiveStats();
        $kma609Compliance = $this->dashboardService->getKma609ComplianceRate();

        return Inertia::render('admin/dashboard/arsip', [
            'archiveStats' => $archiveStats,
            'storageInfo' => $storageInfo,
            'recentArchives' => $recentArchives,
            'monthlyArchiveTrend' => $monthlyArchiveTrend,
            'topUnits' => $topUnits,
            'topClassifications' => $topClassifications,
            'securityLevelDistribution' => $securityLevelDistribution,
            'storageByLocation' => $storageByLocation,
            'retentionAlerts' => $retentionAlerts,
            'recentArchiveActivities' => $recentArchiveActivities,
            'digitalPerUnit' => $digitalPerUnit,
            'verificationProgress' => $verificationProgress,
            'locationDensity' => $locationDensity,
            'vitalArchiveStats' => $vitalArchiveStats,
            'guardedArchiveStats' => $guardedArchiveStats,
            'kma609Compliance' => $kma609Compliance,
        ]);
    }
}
