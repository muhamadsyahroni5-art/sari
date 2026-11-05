<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DispositionStatus;
use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDispositionRequest;
use App\Models\Disposition;
use App\Models\IncomingLetter;
use App\Models\Unit;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DispositionController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', Disposition::class);

        $query = Disposition::select(['id', 'nomor_disposisi', 'status', 'jenis_instruksi', 'deadline_tindak_lanjut', 'created_at', 'dari_user_id', 'kepada_kode_unit', 'incoming_letter_id'])
            ->with([
                'dariUser' => fn ($q) => $q->select(['id', 'name']),
                'kepadaUnit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']),
                'units' => fn ($q) => $q->select(['units.kode_unit', 'units.nama_unit']),
                'incomingLetter' => fn ($q) => $q->select(['id', 'perihal']),
            ]);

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
                    ->orWhereHas('units', fn ($sq) => $sq->where('units.kode_unit', $kode_unit));
            });
        }

        if ($dari = request('dari_tanggal')) {
            $query->whereDate('created_at', '>=', $dari);
        }

        if ($sampai = request('sampai_tanggal')) {
            $query->whereDate('created_at', '<=', $sampai);
        }

        $dispositions = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = Disposition::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as new,
            sum(case when status = ? then 1 else 0 end) as in_progress,
            sum(case when status = ? then 1 else 0 end) as completed,
            sum(case when status = ? then 1 else 0 end) as cancelled
        ', [
            DispositionStatus::New->value,
            DispositionStatus::InProgress->value,
            DispositionStatus::Completed->value,
            DispositionStatus::Cancelled->value,
        ])->first();

        return Inertia::render('admin/dispositions/index', [
            'dispositions' => $dispositions,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status', 'kepada_kode_unit', 'dari_tanggal', 'sampai_tanggal']),
            'units' => Unit::where('status', 'aktif')
                ->where('kode_unit', '!=', 'UK-010')
                ->orderBy('kode_unit')
                ->get(),
        ]);
    }

    public function create()
    {
        $this->authorize('create', Disposition::class);

        return Inertia::render('admin/dispositions/create', [
            'incomingLetters' => IncomingLetter::select(['id', 'nomor_agenda', 'nomor_surat', 'perihal', 'status'])
                ->whereIn('status', [
                    LetterStatus::Draft->value,
                    LetterStatus::Registered->value,
                    LetterStatus::Verified->value,
                    LetterStatus::Disposition->value,
                    LetterStatus::Review->value,
                    LetterStatus::Approval->value,
                ])
                ->orderByDesc('tanggal_diterima')
                ->get(),
            'units' => Unit::where('status', 'aktif')
                ->where('kode_unit', '!=', 'UK-010')
                ->orderBy('kode_unit')
                ->get(),
        ]);
    }

    public function store(StoreDispositionRequest $request)
    {
        $this->authorize('create', Disposition::class);

        $data = $request->validated();
        $kodeUnits = $data['kode_unit_tujuan'];
        $data['kepada_kode_unit'] = $kodeUnits[0];
        unset($data['kode_unit_tujuan']);

        if ($request->hasFile('lampiran')) {
            $data['lampiran'] = $request->file('lampiran')->store('dispositions', 'public');
        }

        $disposition = DB::transaction(function () use ($data, $kodeUnits) {
            $last = Disposition::whereYear('created_at', now()->year)
                ->lockForUpdate()
                ->count();
            $nomor = 'DP/'.now()->format('Y').'/'.str_pad($last + 1, 4, '0', STR_PAD_LEFT);

            $disposition = Disposition::create(array_merge(
                $data,
                ['dari_user_id' => auth()->id(), 'nomor_disposisi' => $nomor]
            ));

            $disposition->units()->sync($kodeUnits);

            return $disposition;
        });

        $this->activityLog->log('create', 'dispositions', $disposition);
        $this->notification->dispositionCreated($disposition);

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

        if (! in_array($disposition->status, [DispositionStatus::New, DispositionStatus::Read, DispositionStatus::InProgress])) {
            return back()->with('error', 'Disposisi tidak dapat diselesaikan karena status saat ini: '.$disposition->status->value);
        }

        $disposition->update([
            'status' => DispositionStatus::Completed->value,
            'completed_at' => now(),
        ]);
        $this->activityLog->log('complete', 'dispositions', $disposition);
        $this->notification->dispositionCompleted($disposition);

        return back()->with('success', 'Disposisi selesai');
    }

    public function edit(Disposition $disposition)
    {
        $this->authorize('update', $disposition);

        return Inertia::render('admin/dispositions/edit', [
            'disposition' => $disposition->load(['dariUser', 'kepadaUnit', 'units', 'incomingLetter']),
            'units' => Unit::where('status', 'aktif')
                ->where('kode_unit', '!=', 'UK-010')
                ->orderBy('kode_unit')
                ->get(),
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

        if (! in_array($disposition->status, [DispositionStatus::New, DispositionStatus::Read, DispositionStatus::InProgress])) {
            return back()->with('error', 'Disposisi tidak dapat dibatalkan karena status saat ini: '.$disposition->status->value);
        }

        $disposition->update(['status' => DispositionStatus::Cancelled->value]);
        $this->activityLog->log('cancel', 'dispositions', $disposition);
        $this->notification->dispositionCancelled($disposition);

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
