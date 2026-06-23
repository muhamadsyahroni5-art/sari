<?php

namespace App\Services;

use App\Enums\ArchiveStatus;
use App\Enums\BorrowStatus;
use App\Enums\DigitizationStatus;
use App\Enums\DisposalStatus;
use App\Enums\GuardedArchiveStatus;
use App\Models\ActivityLog;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Models\ArchiveClassification;
use App\Models\ArchiveDisposal;
use App\Models\ArchiveFile;
use App\Models\Digitization;
use App\Models\GuardedArchive;
use App\Models\IncomingLetter;
use App\Models\OutgoingLetter;
use App\Models\SecurityLevel;
use App\Models\StorageLocation;
use App\Models\Unit;
use App\Models\VitalArchiveRegister;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function getExecutiveSummary(): array
    {
        return [
            'total_archives' => Archive::visibleForUser()->count(),
            'active_archives' => Archive::visibleForUser()->where('status', ArchiveStatus::Active->value)->count(),
            'inactive_archives' => Archive::visibleForUser()->where('status', ArchiveStatus::Inactive->value)->count(),
            'digitizations' => Digitization::count(),
            'pending_qc' => Digitization::where('status', DigitizationStatus::Qc->value)->count(),
            'active_borrows' => ArchiveBorrow::where('status', BorrowStatus::Borrowed->value)->count(),
            'active_archives_borrowed' => ArchiveBorrow::where('status', BorrowStatus::Borrowed->value)->distinct('archive_id')->count('archive_id'),
            'pending_borrows' => ArchiveBorrow::where('status', BorrowStatus::Requested->value)->count(),
            'pending_disposals' => ArchiveDisposal::whereIn('status', [DisposalStatus::Proposed->value, DisposalStatus::Reviewed->value])->count(),
            'incoming_letters_today' => IncomingLetter::whereDate('created_at', today())->count(),
            'outgoing_letters_today' => OutgoingLetter::whereDate('created_at', today())->count(),
            'vital_archives' => VitalArchiveRegister::visibleForUser()->count(),
            'guarded_archives' => GuardedArchive::visibleForUser()->count(),
        ];
    }

    public function getArchiveStats(): array
    {
        return [
            'by_status' => Archive::visibleForUser()->selectRaw('status, count(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status')
                ->toArray(),
            'by_unit' => Archive::visibleForUser()->selectRaw('kode_unit, count(*) as total')
                ->groupBy('kode_unit')
                ->pluck('total', 'kode_unit')
                ->toArray(),
            'by_year' => Archive::visibleForUser()->selectRaw('tahun, count(*) as total')
                ->groupBy('tahun')
                ->orderBy('tahun')
                ->pluck('total', 'tahun')
                ->toArray(),
        ];
    }

    private function dateFormatSql(string $column): string
    {
        $driver = DB::getDriverName();

        return $driver === 'sqlite'
            ? "strftime('%Y-%m', $column)"
            : "DATE_FORMAT($column, '%Y-%m')";
    }

    private function monthlyCounts(string $modelClass, int $months = 12, ?string $dateField = 'created_at', ?\Closure $scopeCallback = null): array
    {
        $start = Carbon::now()->subMonths($months - 1)->startOfMonth();

        $query = $modelClass::where($dateField, '>=', $start);

        if ($scopeCallback) {
            $scopeCallback($query);
        }

        $records = $query
            ->selectRaw($this->dateFormatSql($dateField).' as month, count(*) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $labels = [];
        $values = [];
        for ($i = 0; $i < $months; $i++) {
            $date = Carbon::now()->subMonths($months - 1 - $i);
            $key = $date->format('Y-m');
            $labels[] = $date->isoFormat('MMM Y');
            $values[] = (int) ($records[$key] ?? 0);
        }

        return ['labels' => $labels, 'values' => $values];
    }

    public function getMonthlyArchiveTrend(int $months = 12): array
    {
        return $this->monthlyCounts(Archive::class, $months, 'created_at', fn ($q) => $q->visibleForUser());
    }

    public function getMonthlyDigitizationTrend(int $months = 12): array
    {
        return $this->monthlyCounts(Digitization::class, $months);
    }

    public function getMonthlySuratTrend(int $months = 12): array
    {
        $start = Carbon::now()->subMonths($months - 1)->startOfMonth();

        $masuk = IncomingLetter::where('created_at', '>=', $start)
            ->selectRaw($this->dateFormatSql('created_at').' as month, count(*) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $keluar = OutgoingLetter::where('created_at', '>=', $start)
            ->selectRaw($this->dateFormatSql('created_at').' as month, count(*) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $labels = [];
        $masukValues = [];
        $keluarValues = [];

        for ($i = 0; $i < $months; $i++) {
            $date = Carbon::now()->subMonths($months - 1 - $i);
            $key = $date->format('Y-m');
            $labels[] = $date->isoFormat('MMM Y');
            $masukValues[] = (int) ($masuk[$key] ?? 0);
            $keluarValues[] = (int) ($keluar[$key] ?? 0);
        }

        return [
            'labels' => $labels,
            'incoming' => $masukValues,
            'outgoing' => $keluarValues,
        ];
    }

    public function getStorageInfo(): array
    {
        $totalArchives = Archive::visibleForUser()->count();
        $totalFiles = ArchiveFile::distinct('archive_id')->count('archive_id');
        $totalFileSize = ArchiveFile::sum('file_size') ?? 0;
        $digitalPercentage = $totalArchives > 0
            ? round($totalFiles / $totalArchives * 100, 1)
            : 0;

        $fileSizeMB = round($totalFileSize / 1048576, 1);
        $fileSizeGB = round($totalFileSize / 1073741824, 2);

        $capacityMB = 5120; // asumsi 5GB kapasitas — bisa disesuaikan

        return [
            'total_archives' => $totalArchives,
            'total_files' => $totalFiles,
            'digital_percentage' => $digitalPercentage,
            'file_size_mb' => $fileSizeMB,
            'file_size_gb' => $fileSizeGB,
            'capacity_mb' => $capacityMB,
            'usage_percentage' => $capacityMB > 0 ? round(min(($fileSizeMB / $capacityMB) * 100, 100), 1) : 0,
        ];
    }

    public function getTopUnits(int $limit = 5): array
    {
        return Archive::visibleForUser()->selectRaw('archives.kode_unit, units.nama_unit, count(*) as total')
            ->join('units', 'units.kode_unit', '=', 'archives.kode_unit')
            ->groupBy('archives.kode_unit', 'units.nama_unit')
            ->orderByDesc('total')
            ->limit($limit)
            ->get()
            ->map(fn ($item) => [
                'kode_unit' => $item->kode_unit,
                'nama_unit' => $item->nama_unit,
                'total' => $item->total,
            ])
            ->toArray();
    }

    public function getOverdueBorrows(): int
    {
        return ArchiveBorrow::where('status', BorrowStatus::Borrowed->value)
            ->whereDate('batas_waktu', '<', today())
            ->count();
    }

    public function getTopClassifications(int $limit = 5): array
    {
        $user = auth()->user();

        return ArchiveClassification::selectRaw('archive_classifications.nama_klasifikasi, count(*) as total')
            ->join('archives', 'archives.kode_klasifikasi', '=', 'archive_classifications.kode_klasifikasi')
            ->when($user && ! $user->can('archives.view_all'), fn ($q) => $q->where('archives.kode_unit', $user->kode_unit))
            ->groupBy('archive_classifications.id', 'archive_classifications.nama_klasifikasi')
            ->orderByDesc('total')
            ->limit($limit)
            ->pluck('total', 'nama_klasifikasi')
            ->toArray();
    }

    public function getSecurityLevelDistribution(): array
    {
        $user = auth()->user();

        $raw = SecurityLevel::selectRaw('security_levels.nama_tingkat, count(archives.id) as total')
            ->leftJoin('archives', 'archives.security_level_id', '=', 'security_levels.id')
            ->when($user && ! $user->can('archives.view_all'), fn ($q) => $q->where('archives.kode_unit', $user->kode_unit))
            ->groupBy('security_levels.id', 'security_levels.nama_tingkat')
            ->orderByDesc('total')
            ->pluck('total', 'nama_tingkat');

        $result = [];
        foreach ($raw as $name => $count) {
            $result[] = ['name' => $name, 'total' => (int) $count];
        }

        return $result;
    }

    // ─── Prioritas 2 (Manajerial) ───────────────────────────────

    public function getStorageByLocation(): array
    {
        return StorageLocation::withCount('archives')
            ->orderByDesc('archives_count')
            ->get()
            ->filter(fn ($loc) => $loc->archives_count > 0)
            ->values()
            ->map(fn ($loc) => [
                'location' => $loc->display_name,
                'ruang' => $loc->ruang,
                'rak' => $loc->rak,
                'box' => $loc->box,
                'total' => $loc->archives_count,
            ])
            ->toArray();
    }

    public function getRetentionAlerts(int $limit = 10): array
    {
        $now = Carbon::now()->year;

        $archives = Archive::visibleForUser()->whereNotNull('retention_schedule_id')
            ->whereNotNull('tahun')
            ->with('retentionSchedule')
            ->orderBy('tahun', 'desc')
            ->take($limit * 3)
            ->get();

        $alerts = collect();
        foreach ($archives as $archive) {
            if ($alerts->count() >= $limit) {
                break;
            }

            $schedule = $archive->retentionSchedule;
            if (! $schedule) {
                continue;
            }

            $yearsSince = $now - (int) $archive->tahun;
            $batasAktif = (int) $schedule->retensi_aktif_tahun;
            $batasInaktif = (int) $schedule->retensi_inaktif_tahun;

            $isNearLimit = match ($archive->status->value) {
                'active' => $yearsSince >= ($batasAktif - 1),
                'inactive' => $yearsSince >= ($batasAktif + $batasInaktif - 1),
                default => false,
            };

            if (! $isNearLimit) {
                continue;
            }

            $alerts->push([
                'id' => $archive->id,
                'nomor_arsip' => $archive->nomor_arsip,
                'judul_arsip' => $archive->judul_arsip,
                'status' => $archive->status->value,
                'tahun' => $archive->tahun,
                'nasib_akhir' => $schedule->nasib_akhir,
                'keterangan' => sprintf('Retensi aktif %d th, inaktif %d th', $schedule->retensi_aktif_tahun, $schedule->retensi_inaktif_tahun),
            ]);
        }

        return $alerts->toArray();
    }

    public function getRecentArchiveActivities(int $limit = 10): array
    {
        return ActivityLog::whereIn('module', ['archive', 'digitization', 'archive_borrow', 'archive_disposal'])
            ->with('user')
            ->latest()
            ->take($limit)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'user' => $log->user?->name ?? 'System',
                'action' => $log->action,
                'module' => $log->module,
                'description' => $log->description,
                'created_at' => $log->created_at->toDateTimeString(),
            ])
            ->toArray();
    }

    // ─── Prioritas 3 (Detail) ───────────────────────────────────

    public function getDigitalPerUnit(): array
    {
        $units = Unit::whereHas('archives', fn ($q) => $q->visibleForUser())->withCount(['archives' => fn ($q) => $q->visibleForUser()])->get();

        $user = auth()->user();

        $digitalCounts = ArchiveFile::selectRaw('archives.kode_unit, count(distinct archive_files.archive_id) as total')
            ->join('archives', 'archive_files.archive_id', '=', 'archives.id')
            ->when($user && ! $user->can('archives.view_all'), fn ($q) => $q->where('archives.kode_unit', $user->kode_unit))
            ->groupBy('archives.kode_unit')
            ->pluck('total', 'kode_unit');

        $result = [];
        foreach ($units as $unit) {
            $totalArchives = $unit->archives_count;
            $digitalCount = (int) ($digitalCounts[$unit->kode_unit] ?? 0);

            $result[] = [
                'kode_unit' => $unit->kode_unit,
                'nama_unit' => $unit->nama_unit,
                'total' => $totalArchives,
                'digital' => $digitalCount,
                'fisik' => $totalArchives - $digitalCount,
                'persentase_digital' => $totalArchives > 0 ? round($digitalCount / $totalArchives * 100, 1) : 0,
            ];
        }

        usort($result, fn ($a, $b) => $b['total'] <=> $a['total']);

        return $result;
    }

    public function getVerificationProgress(): array
    {
        $total = Archive::visibleForUser()->count();
        $verified = Archive::visibleForUser()->whereNotNull('verified_by')->count();
        $pending = $total - $verified;

        return [
            'total' => $total,
            'verified' => $verified,
            'pending' => $pending,
            'persentase' => $total > 0 ? round($verified / $total * 100, 1) : 0,
        ];
    }

    // ─── KMA 609 / 2024 — Arsip Vital & Terjaga ──────────────

    public function getVitalArchiveStats(): array
    {
        return [
            'total' => VitalArchiveRegister::visibleForUser()->count(),
            'verified' => VitalArchiveRegister::visibleForUser()->whereNotNull('verified_by')->count(),
            'pending' => VitalArchiveRegister::visibleForUser()->whereNull('verified_by')->count(),
            'upcoming_evaluations' => VitalArchiveRegister::visibleForUser()->whereNotNull('tgl_evaluasi_berikutnya')
                ->where('tgl_evaluasi_berikutnya', '<=', now()->addMonths(3))
                ->count(),
            'per_unit' => VitalArchiveRegister::visibleForUser()->selectRaw('unit_pengolah, count(*) as total')
                ->groupBy('unit_pengolah')
                ->pluck('total', 'unit_pengolah')
                ->toArray(),
        ];
    }

    public function getGuardedArchiveStats(): array
    {
        return [
            'total' => GuardedArchive::visibleForUser()->count(),
            'by_status' => GuardedArchive::visibleForUser()->selectRaw('status, count(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status')
                ->toArray(),
            'by_kategori' => GuardedArchive::visibleForUser()->selectRaw('kategori, count(*) as total')
                ->groupBy('kategori')
                ->pluck('total', 'kategori')
                ->toArray(),
        ];
    }

    public function getKma609ComplianceRate(): array
    {
        $totalVital = VitalArchiveRegister::visibleForUser()->count();
        $totalVitalWithEval = VitalArchiveRegister::visibleForUser()->whereNotNull('tgl_evaluasi_terakhir')->count();
        $totalVitalWithProtection = VitalArchiveRegister::visibleForUser()->whereNotNull('metode_pelindungan')->count();

        $totalGuarded = GuardedArchive::visibleForUser()->count();
        $totalGuardedFiled = GuardedArchive::visibleForUser()->where('status', GuardedArchiveStatus::Filed)->count();
        $totalGuardedReported = GuardedArchive::visibleForUser()->where('status', GuardedArchiveStatus::Reported)->count();

        $total = $totalVital + $totalGuarded;
        $completed = $totalVitalWithEval + $totalGuardedFiled;

        return [
            'total_items' => $total,
            'compliant_items' => $completed,
            'compliance_rate' => $total > 0 ? round($completed / $total * 100, 1) : 0,
            'total_vital' => $totalVital,
            'vital_with_evaluation' => $totalVitalWithEval,
            'vital_with_protection' => $totalVitalWithProtection,
            'total_guarded' => $totalGuarded,
            'guarded_filed' => $totalGuardedFiled,
            'guarded_reported' => $totalGuardedReported,
        ];
    }

    // ─────────────────────────────────────────────────────────────

    public function getLocationDensity(): array
    {
        return StorageLocation::withCount('archives')
            ->orderByDesc('archives_count')
            ->get()
            ->filter(fn ($loc) => $loc->archives_count > 0)
            ->values()
            ->map(fn ($loc) => [
                'location' => $loc->display_name,
                'ruang' => $loc->ruang,
                'rak' => $loc->rak,
                'total' => $loc->archives_count,
            ])
            ->toArray();
    }
}
