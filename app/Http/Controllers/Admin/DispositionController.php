<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DispositionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDispositionRequest;
use App\Models\Disposition;
use App\Models\IncomingLetter;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DispositionController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', Disposition::class);

        $query = Disposition::with(['dariUser', 'kepadaUnit', 'units', 'incomingLetter']);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_disposisi', 'like', "%{$search}%")
                    ->orWhere('catatan_instruksi', 'like', "%{$search}%")
                    ->orWhereHas('incomingLetter', fn ($sq) => $sq->where('perihal', 'like', "%{$search}%"));
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        if ($kode_unit = request('kepada_kode_unit')) {
            $query->where(function ($q) use ($kode_unit) {
                $q->where('kepada_kode_unit', $kode_unit)
                    ->orWhereHas('units', fn ($sq) => $sq->where('kode_unit', $kode_unit));
            });
        }

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('created_at', '>=', $dari);
        }

        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('created_at', '<=', $sampai);
        }

        $dispositions = $query->orderBy('created_at', 'desc')->paginate(20);

        $stats = [
            'total' => Disposition::count(),
            'new' => Disposition::where('status', 'new')->count(),
            'in_progress' => Disposition::where('status', 'in_progress')->count(),
            'completed' => Disposition::where('status', 'completed')->count(),
            'cancelled' => Disposition::where('status', 'cancelled')->count(),
        ];

        return Inertia::render('admin/dispositions/index', [
            'dispositions' => $dispositions,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status', 'kepada_kode_unit', 'dari_tanggal', 'sampai_tanggal']),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function create()
    {
        $this->authorize('create', Disposition::class);

        return Inertia::render('admin/dispositions/create', [
            'incomingLetters' => IncomingLetter::where('status', 'verified')->get(),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function store(StoreDispositionRequest $request)
    {
        $this->authorize('create', Disposition::class);

        $nomor = 'DP/'.now()->format('Y').'/'.str_pad(Disposition::whereYear('created_at', now()->year)->count() + 1, 4, '0', STR_PAD_LEFT);

        $data = $request->validated();
        $kodeUnits = $data['kode_unit_tujuan'];
        $data['kepada_kode_unit'] = $kodeUnits[0];
        unset($data['kode_unit_tujuan']);

        if ($request->hasFile('lampiran')) {
            $data['lampiran'] = $request->file('lampiran')->store('dispositions', 'public');
        }

        $disposition = Disposition::create(array_merge(
            $data,
            ['dari_user_id' => auth()->id(), 'nomor_disposisi' => $nomor]
        ));

        $disposition->units()->sync($kodeUnits);
        $this->activityLog->log('create', 'dispositions', $disposition);

        return redirect()->route('admin.dispositions.index')
            ->with('success', 'Disposisi berhasil dikirim');
    }

    public function show(Disposition $disposition)
    {
        $this->authorize('view', $disposition);

        $disposition->load(['dariUser', 'kepadaUnit', 'units', 'incomingLetter', 'logs' => fn ($q) => $q->with('user')->latest()]);

        return Inertia::render('admin/dispositions/show', [
            'disposition' => $disposition,
        ]);
    }

    public function complete(Disposition $disposition)
    {
        $this->authorize('complete', $disposition);

        $disposition->update([
            'status' => DispositionStatus::Completed->value,
            'completed_at' => now(),
        ]);
        $this->activityLog->log('complete', 'dispositions', $disposition);

        return back()->with('success', 'Disposisi selesai');
    }

    public function edit(Disposition $disposition)
    {
        $this->authorize('update', $disposition);

        return Inertia::render('admin/dispositions/edit', [
            'disposition' => $disposition->load(['dariUser', 'kepadaUnit', 'units', 'incomingLetter']),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function update(Request $request, Disposition $disposition)
    {
        $this->authorize('update', $disposition);

        $data = $request->validate([
            'catatan_instruksi' => 'required|string',
            'kode_unit_tujuan' => 'required|array|min:1',
            'kode_unit_tujuan.*' => 'required|string|exists:units,kode_unit',
            'jenis_instruksi' => 'required|string|in:disposisi,koordinasi,saran,informasi',
            'tujuan_lainnya' => 'nullable|string|max:500',
            'lampiran' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:10240',
            'deadline_tindak_lanjut' => 'nullable|date',
        ]);

        $kodeUnits = $data['kode_unit_tujuan'];
        $data['kepada_kode_unit'] = $kodeUnits[0];
        unset($data['kode_unit_tujuan']);

        if ($request->hasFile('lampiran')) {
            if ($disposition->lampiran) {
                Storage::disk('public')->delete($disposition->lampiran);
            }
            $data['lampiran'] = $request->file('lampiran')->store('dispositions', 'public');
        } else {
            unset($data['lampiran']);
        }

        $disposition->update($data);
        $disposition->units()->sync($kodeUnits);
        $this->activityLog->log('update', 'dispositions', $disposition);

        return redirect()->route('admin.dispositions.index')
            ->with('success', 'Disposisi berhasil diperbarui');
    }

    public function cancel(Disposition $disposition)
    {
        $this->authorize('cancel', $disposition);

        $disposition->update(['status' => DispositionStatus::Cancelled->value]);
        $this->activityLog->log('cancel', 'dispositions', $disposition);

        return back()->with('success', 'Disposisi dibatalkan');
    }

    public function downloadLampiran(Disposition $disposition)
    {
        $this->authorize('view', $disposition);

        if (! $disposition->lampiran || ! Storage::disk('public')->exists($disposition->lampiran)) {
            return back()->with('error', 'File lampiran tidak ditemukan');
        }

        return Storage::disk('public')->download($disposition->lampiran);
    }
}
