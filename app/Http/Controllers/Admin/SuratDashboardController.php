<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DispositionStatus;
use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Models\Disposition;
use App\Models\IncomingLetter;
use App\Models\OutgoingLetter;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SuratDashboardController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', IncomingLetter::class);

        $now = Carbon::now();

        $stats = [
            'incoming_total' => IncomingLetter::count(),
            'outgoing_total' => OutgoingLetter::count(),
            'incoming_month' => IncomingLetter::whereDate('tanggal_diterima', '>=', $now->copy()->startOfMonth())->count(),
            'outgoing_month' => OutgoingLetter::whereDate('tanggal_surat', '>=', $now->copy()->startOfMonth())->count(),
            'active_dispositions' => Disposition::whereIn('status', [
                DispositionStatus::New->value,
                DispositionStatus::Read->value,
                DispositionStatus::InProgress->value,
            ])->count(),
            'pending_outgoing' => OutgoingLetter::whereIn('status', [
                LetterStatus::Review->value,
                LetterStatus::Approval->value,
            ])->count(),
        ];

        $incomingByStatus = IncomingLetter::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $outgoingByStatus = OutgoingLetter::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $recentIncoming = IncomingLetter::with('creator')
            ->latest('tanggal_diterima')
            ->take(5)
            ->get()
            ->map(fn (IncomingLetter $letter) => [
                'id' => $letter->id,
                'nomor_surat' => $letter->nomor_surat,
                'perihal' => $letter->perihal,
                'pengirim' => $letter->pengirim,
                'tanggal' => $letter->tanggal_diterima?->format('Y-m-d'),
                'status' => $letter->status->value,
            ]);

        $recentOutgoing = OutgoingLetter::with('creator')
            ->latest('tanggal_surat')
            ->take(5)
            ->get()
            ->map(fn (OutgoingLetter $letter) => [
                'id' => $letter->id,
                'nomor_surat' => $letter->nomor_surat,
                'perihal' => $letter->perihal,
                'tujuan' => $letter->tujuan,
                'tanggal' => $letter->tanggal_surat?->format('Y-m-d'),
                'status' => $letter->status->value,
            ]);

        return Inertia::render('admin/surat/dashboard', [
            'stats' => $stats,
            'incomingByStatus' => $incomingByStatus,
            'outgoingByStatus' => $outgoingByStatus,
            'trend' => $this->monthlySuratTrend(),
            'recentIncoming' => $recentIncoming,
            'recentOutgoing' => $recentOutgoing,
        ]);
    }

    private function monthlySuratTrend(int $months = 12): array
    {
        $start = Carbon::now()->subMonths($months - 1)->startOfMonth();
        $driver = DB::getDriverName();

        $dateExprMasuk = $driver === 'sqlite'
            ? "strftime('%Y-%m', tanggal_diterima)"
            : "DATE_FORMAT(tanggal_diterima, '%Y-%m')";

        $dateExprKeluar = $driver === 'sqlite'
            ? "strftime('%Y-%m', tanggal_surat)"
            : "DATE_FORMAT(tanggal_surat, '%Y-%m')";

        $masuk = IncomingLetter::where('tanggal_diterima', '>=', $start)
            ->selectRaw($dateExprMasuk.' as month, count(*) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month');

        $keluar = OutgoingLetter::where('tanggal_surat', '>=', $start)
            ->selectRaw($dateExprKeluar.' as month, count(*) as total')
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
            'masuk' => $masukValues,
            'keluar' => $keluarValues,
        ];
    }
}
