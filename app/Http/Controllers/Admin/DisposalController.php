<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\DisposalStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDisposalRequest;
use App\Models\Archive;
use App\Models\ArchiveDisposal;
use App\Models\DisposalApproval;
use App\Services\ActivityLogService;
use Inertia\Inertia;

class DisposalController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $disposals = ArchiveDisposal::with(['archive', 'creator'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/disposals/index', [
            'disposals' => $disposals,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/disposals/create', [
            'archives' => Archive::whereIn('status', [ArchiveStatus::Inactive->value, ArchiveStatus::Active->value])->get(),
        ]);
    }

    public function store(StoreDisposalRequest $request)
    {
        $disposal = ArchiveDisposal::create(array_merge(
            $request->validated(),
            ['created_by' => auth()->id(), 'status' => DisposalStatus::Identified->value]
        ));
        $this->activityLog->log('create', 'disposals', $disposal);

        return redirect()->route('admin.disposals.index')
            ->with('success', 'Usulan penyusutan dibuat');
    }

    public function submit(ArchiveDisposal $archiveDisposal)
    {
        $archiveDisposal->update(['status' => DisposalStatus::Proposed->value]);
        $this->activityLog->log('submit', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan telah disubmit');
    }

    public function review(ArchiveDisposal $archiveDisposal)
    {
        $archiveDisposal->update(['status' => DisposalStatus::Reviewed->value]);
        DisposalApproval::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'user_id' => auth()->id(),
            'tahap' => 'verifikasi',
            'keputusan' => 'setuju',
            'approved_at' => now(),
        ]);
        $this->activityLog->log('review', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan direview');
    }

    public function approve(ArchiveDisposal $archiveDisposal)
    {
        $archiveDisposal->update(['status' => DisposalStatus::Approved->value]);
        DisposalApproval::create([
            'archive_disposal_id' => $archiveDisposal->id,
            'user_id' => auth()->id(),
            'tahap' => 'approval_final',
            'keputusan' => 'setuju',
            'approved_at' => now(),
        ]);
        $this->activityLog->log('approve', 'disposals', $archiveDisposal);

        return back()->with('success', 'Usulan penyusutan disetujui');
    }

    public function destroy(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('destroy', $archiveDisposal);
        $archiveDisposal->update(['status' => DisposalStatus::Destroyed->value, 'tanggal_destroy' => now()]);
        if ($archiveDisposal->archive) {
            $archiveDisposal->archive->delete();
        }
        $this->activityLog->log('destroy', 'disposals', $archiveDisposal);

        return back()->with('success', 'Arsip berhasil dimusnahkan');
    }

    public function transfer(ArchiveDisposal $archiveDisposal)
    {
        $this->authorize('transfer', $archiveDisposal);
        $archiveDisposal->update(['status' => DisposalStatus::Transferred->value, 'tanggal_transfer' => now()]);
        $this->activityLog->log('transfer', 'disposals', $archiveDisposal);

        return back()->with('success', 'Arsip berhasil ditransfer');
    }
}
