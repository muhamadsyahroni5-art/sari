<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArchiveStatus;
use App\Enums\BorrowStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBorrowRequest;
use App\Models\Archive;
use App\Models\ArchiveBorrow;
use App\Services\ActivityLogService;
use Inertia\Inertia;

class BorrowController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $borrows = ArchiveBorrow::with(['archive', 'peminjam', 'penyetuju'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/borrows/index', [
            'borrows' => $borrows,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/borrows/create', [
            'archives' => Archive::where('status', ArchiveStatus::Active->value)->get(),
        ]);
    }

    public function store(StoreBorrowRequest $request)
    {
        $borrow = ArchiveBorrow::create(array_merge(
            $request->validated(),
            ['peminjam_id' => auth()->id(), 'status' => BorrowStatus::Requested->value]
        ));

        $this->activityLog->log('request', 'borrows', $borrow);

        return redirect()->route('admin.borrows.index')
            ->with('success', 'Permintaan peminjaman diajukan');
    }

    public function approve(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('approve', $archiveBorrow);
        $archiveBorrow->update([
            'status' => BorrowStatus::Borrowed->value,
            'disetujui_by' => auth()->id(),
            'tanggal_pinjam' => now(),
        ]);
        $this->activityLog->log('approve', 'borrows', $archiveBorrow);

        return back()->with('success', 'Peminjaman disetujui');
    }

    public function reject(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('approve', $archiveBorrow);
        $archiveBorrow->update(['status' => BorrowStatus::Rejected->value]);
        $this->activityLog->log('reject', 'borrows', $archiveBorrow);

        return back()->with('success', 'Peminjaman ditolak');
    }

    public function return(ArchiveBorrow $archiveBorrow)
    {
        $this->authorize('return', $archiveBorrow);
        $archiveBorrow->update([
            'status' => BorrowStatus::Returned->value,
            'tanggal_kembali' => now(),
        ]);
        $this->activityLog->log('return', 'borrows', $archiveBorrow);

        return back()->with('success', 'Arsip telah dikembalikan');
    }
}
