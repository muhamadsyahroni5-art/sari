<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOutgoingLetterRequest;
use App\Models\ArchiveClassification;
use App\Models\OutgoingLetter;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Inertia\Inertia;

class OutgoingLetterController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $letters = OutgoingLetter::with(['classification', 'unitPengirim', 'creator'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/outgoing-letters/index', [
            'letters' => $letters,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/outgoing-letters/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function store(StoreOutgoingLetterRequest $request)
    {
        $letter = OutgoingLetter::create(array_merge(
            $request->validated(),
            ['created_by' => auth()->id()]
        ));
        $this->activityLog->log('create', 'outgoing_letters', $letter);

        return redirect()->route('admin.outgoing-letters.index')
            ->with('success', 'Surat keluar berhasil dibuat');
    }

    public function show(OutgoingLetter $outgoingLetter)
    {
        $outgoingLetter->load(['classification', 'unitPengirim', 'creator', 'reviewer', 'approver']);

        return Inertia::render('admin/outgoing-letters/show', [
            'letter' => $outgoingLetter,
        ]);
    }

    public function review(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('review', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Review->value,
            'reviewed_by' => auth()->id(),
        ]);
        $this->activityLog->log('review', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat masuk review');
    }

    public function approve(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('approve', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Approval->value,
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);
        $this->activityLog->log('approve', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah disetujui');
    }

    public function sign(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('sign', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Signed->value,
            'signed_by' => auth()->id(),
            'signed_at' => now(),
            'tanggal_surat' => now(),
            'nomor_surat' => 'OUT-'.now()->format('Ymd').'-'.str_pad($outgoingLetter->id, 4, '0', STR_PAD_LEFT),
        ]);
        $this->activityLog->log('sign', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah ditandatangani');
    }

    public function send(OutgoingLetter $outgoingLetter)
    {
        $this->authorize('send', $outgoingLetter);

        $outgoingLetter->update([
            'status' => LetterStatus::Sent->value,
            'sent_at' => now(),
        ]);
        $this->activityLog->log('send', 'outgoing_letters', $outgoingLetter);

        return back()->with('success', 'Surat telah dikirim');
    }
}
