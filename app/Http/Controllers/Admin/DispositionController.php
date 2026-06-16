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
use Inertia\Inertia;

class DispositionController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', Disposition::class);

        $dispositions = Disposition::with(['dariUser', 'kepadaUnit', 'incomingLetter'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/dispositions/index', [
            'dispositions' => $dispositions,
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

        $disposition = Disposition::create(array_merge(
            $request->validated(),
            ['dari_user_id' => auth()->id()]
        ));
        $this->activityLog->log('create', 'dispositions', $disposition);

        return redirect()->route('admin.dispositions.index')
            ->with('success', 'Disposisi berhasil dikirim');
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
            'disposition' => $disposition->load(['dariUser', 'kepadaUnit', 'incomingLetter']),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function update(Request $request, Disposition $disposition)
    {
        $this->authorize('update', $disposition);

        $data = $request->validate([
            'catatan_instruksi' => 'required|string',
            'kepada_kode_unit' => 'required|exists:units,kode_unit',
            'deadline_tindak_lanjut' => 'nullable|date',
        ]);

        $disposition->update($data);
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
}
