<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DigitizationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDigitizationRequest;
use App\Http\Requests\UpdateDigitizationRequest;
use App\Models\Archive;
use App\Models\Digitization;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Dompdf\Dompdf;
use Inertia\Inertia;

class DigitizationController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
        private readonly NotificationService $notification,
    ) {}

    public function index()
    {
        $query = Digitization::select(['id', 'nomor_register', 'status', 'jenis_alih_media', 'created_at', 'archive_id', 'created_by'])
            ->with(['creator' => fn ($q) => $q->select(['id', 'name']), 'archive' => fn ($q) => $q->select(['id', 'judul_arsip'])]);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nomor_register', 'like', "%{$search}%")
                    ->orWhereHas('archive', fn ($a) => $a->where('judul_arsip', 'like', "%{$search}%"));
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        $digitizations = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = Digitization::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as register,
            sum(case when status = ? or status = ? or status = ? then 1 else 0 end) as in_progress,
            sum(case when status = ? then 1 else 0 end) as verified,
            sum(case when status = ? then 1 else 0 end) as approved
        ', [
            DigitizationStatus::Register->value,
            DigitizationStatus::Scan->value,
            DigitizationStatus::Ocr->value,
            DigitizationStatus::Qc->value,
            DigitizationStatus::Verification->value,
            DigitizationStatus::Approved->value,
        ])->first();

        return Inertia::render('admin/digitizations/index', [
            'digitizations' => $digitizations,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status']),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/digitizations/create', [
            'archives' => Archive::visibleForUser()->select('id', 'nomor_arsip', 'judul_arsip')->get(),
        ]);
    }

    public function store(StoreDigitizationRequest $request)
    {
        $digitization = Digitization::create(array_merge(
            $request->validated(),
            ['created_by' => auth()->id(), 'status' => DigitizationStatus::Register->value]
        ));
        $this->activityLog->log('create', 'digitizations', $digitization);
        $this->notification->digitizationRegistered($digitization);

        return redirect()->route('admin.digitizations.index')
            ->with('success', 'Registrasi alih media berhasil');
    }

    public function show(Digitization $digitization)
    {
        $digitization->load(['creator', 'verifier', 'archive', 'files', 'ocrResults', 'qualityControls']);

        return Inertia::render('admin/digitizations/show', [
            'digitization' => $digitization,
        ]);
    }

    public function edit(Digitization $digitization)
    {
        $this->authorize('update', $digitization);

        return Inertia::render('admin/digitizations/edit', [
            'digitization' => $digitization,
            'archives' => Archive::visibleForUser()->select('id', 'nomor_arsip', 'judul_arsip')->get(),
        ]);
    }

    public function update(UpdateDigitizationRequest $request, Digitization $digitization)
    {
        $this->authorize('update', $digitization);
        $digitization->update($request->validated());
        $this->activityLog->log('update', 'digitizations', $digitization);

        return redirect()->route('admin.digitizations.index')
            ->with('success', 'Registrasi alih media berhasil diperbarui');
    }

    private function validateStatusTransition(Digitization $digitization, string $expected): void
    {
        $current = $digitization->status?->value;
        if ($current !== $expected) {
            abort(422, "Status saat ini ($current) tidak dapat diproses. Status yang diharapkan: $expected");
        }
    }

    public function verify(Digitization $digitization)
    {
        $this->authorize('verify', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Qc->value);
        $digitization->update(['status' => DigitizationStatus::Verification->value]);
        $this->activityLog->log('verify', 'digitizations', $digitization);
        $this->notification->digitizationVerified($digitization);

        return back()->with('success', 'Dokumen telah diverifikasi');
    }

    public function approve(Digitization $digitization)
    {
        $this->authorize('approve', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Verification->value);
        $digitization->update([
            'status' => DigitizationStatus::Approved->value,
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        $this->activityLog->log('approve', 'digitizations', $digitization);
        $this->notification->digitizationApproved($digitization);

        return back()->with('success', 'Dokumen alih media disetujui');
    }

    public function reject(Digitization $digitization)
    {
        $this->authorize('approve', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Verification->value);
        $digitization->update(['status' => DigitizationStatus::Revision->value]);
        $this->activityLog->log('reject', 'digitizations', $digitization);
        $this->notification->digitizationRejected($digitization);

        return back()->with('success', 'Dokumen dikembalikan ke revisi');
    }

    public function scan(Digitization $digitization)
    {
        $this->authorize('scan', $digitization);
        $current = $digitization->status?->value;
        if (! in_array($current, ['register', 'revision'])) {
            abort(422, "Status saat ini ($current) tidak dapat diproses. Hanya status Register atau Revisi yang dapat diproses");
        }
        $digitization->update(['status' => DigitizationStatus::Scan->value]);
        $this->activityLog->log('scan', 'digitizations', $digitization);

        return back()->with('success', 'Dokumen masuk proses scanning');
    }

    public function ocr(Digitization $digitization)
    {
        $this->authorize('ocr', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Scan->value);
        $digitization->update(['status' => DigitizationStatus::Ocr->value]);
        $digitization->ocrResults()->create([
            'status' => 'pending',
            'confidence_score' => 0,
        ]);
        $this->activityLog->log('ocr', 'digitizations', $digitization);

        return back()->with('success', 'OCR processing dimulai');
    }

    public function qc(Digitization $digitization)
    {
        $this->authorize('qc', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Ocr->value);
        $digitization->loadMissing('qualityControls');

        return Inertia::render('admin/digitizations/qc', [
            'digitization' => $digitization,
        ]);
    }

    public function qcApprove(Digitization $digitization)
    {
        $this->authorize('qcApprove', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Ocr->value);
        $digitization->qualityControls()->create([
            'qc_by' => auth()->id(),
            'hasil' => 'approved',
            'qc_at' => now(),
        ]);
        $digitization->update(['status' => DigitizationStatus::Qc->value]);
        $this->activityLog->log('qc_approve', 'digitizations', $digitization);
        $this->notification->digitizationQcApproved($digitization);

        return back()->with('success', 'QC lulus');
    }

    public function qcReject(Digitization $digitization)
    {
        $this->authorize('qcApprove', $digitization);
        $this->validateStatusTransition($digitization, DigitizationStatus::Ocr->value);
        $digitization->qualityControls()->create([
            'qc_by' => auth()->id(),
            'hasil' => 'rejected',
            'qc_at' => now(),
        ]);
        $digitization->update(['status' => DigitizationStatus::Revision->value]);
        $this->activityLog->log('qc_reject', 'digitizations', $digitization);
        $this->notification->digitizationQcRejected($digitization);

        return back()->with('success', 'QC ditolak, dokumen dikembalikan ke revisi');
    }

    public function generateReport(Digitization $digitization)
    {
        $this->authorize('report', $digitization);
        $digitization->load(['creator', 'archive', 'files', 'ocrResults', 'qualityControls']);

        return Inertia::render('admin/digitizations/report', [
            'digitization' => $digitization,
        ]);
    }

    public function cetakBeritaAcara(Digitization $digitization)
    {
        $this->authorize('report', $digitization);

        $digitization->load(['archive.classification', 'archive.unit', 'creator', 'verifier', 'files']);

        $dompdf = new Dompdf;
        $dompdf->loadHtml(view('exports.berita-acara-alih-media', ['digitization' => $digitization])->render());
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="berita-acara-alih-media-'.$digitization->nomor_register.'.pdf"',
        ]);
    }

    public function destroy(Digitization $digitization)
    {
        $this->authorize('delete', $digitization);
        $digitization->delete();
        $this->activityLog->log('delete', 'digitizations', $digitization);

        return redirect()->route('admin.digitizations.index')
            ->with('success', 'Registrasi alih media berhasil dihapus');
    }
}
