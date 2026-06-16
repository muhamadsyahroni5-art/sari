<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LetterStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreIncomingLetterRequest;
use App\Models\ArchiveClassification;
use App\Models\IncomingLetter;
use App\Models\Unit;
use App\Services\ActivityLogService;
use Inertia\Inertia;

class IncomingLetterController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $letters = IncomingLetter::with(['classification', 'unitTujuan', 'creator'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/incoming-letters/index', [
            'letters' => $letters,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/incoming-letters/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
            'units' => Unit::where('status', 'aktif')->get(),
        ]);
    }

    public function store(StoreIncomingLetterRequest $request)
    {
        $letter = IncomingLetter::create(array_merge(
            $request->validated(),
            ['created_by' => auth()->id()]
        ));
        $this->activityLog->log('create', 'incoming_letters', $letter);

        return redirect()->route('admin.incoming-letters.index')
            ->with('success', 'Surat masuk berhasil dicatat');
    }

    public function show(IncomingLetter $incomingLetter)
    {
        $incomingLetter->load(['classification', 'unitTujuan', 'creator', 'verifier', 'files', 'dispositions']);

        return Inertia::render('admin/incoming-letters/show', [
            'letter' => $incomingLetter,
        ]);
    }

    public function verify(IncomingLetter $incomingLetter)
    {
        $this->authorize('verify', $incomingLetter);

        $incomingLetter->update([
            'status' => LetterStatus::Verified->value,
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        $this->activityLog->log('verify', 'incoming_letters', $incomingLetter);

        return back()->with('success', 'Surat masuk diverifikasi');
    }
}
