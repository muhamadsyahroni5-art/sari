<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OcrResult;
use Inertia\Inertia;

class OcrResultController extends Controller
{
    public function index()
    {
        $query = OcrResult::select(['id', 'digitization_id', 'digitization_file_id', 'status', 'error_message', 'confidence_score', 'created_at'])
            ->with(['digitization' => fn ($q) => $q->select(['id', 'nomor_register']), 'digitizationFile' => fn ($q) => $q->select(['id', 'nama_file'])]);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('digitization', fn ($sq) => $sq->where('nomor_register', 'like', "%{$search}%"))
                    ->orWhereHas('digitization.archive', fn ($sq) => $sq->where('judul_arsip', 'like', "%{$search}%"));
            });
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        $ocrResults = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = OcrResult::selectRaw('
            count(*) as total,
            sum(case when status = ? then 1 else 0 end) as selesai,
            sum(case when status = ? then 1 else 0 end) as pending,
            sum(case when status = ? then 1 else 0 end) as gagal
        ', ['selesai', 'pending', 'gagal'])->first();

        return Inertia::render('admin/ocr-results/index', [
            'ocrResults' => $ocrResults,
            'stats' => $stats,
            'filters' => request()->only(['search', 'status']),
        ]);
    }

    public function show(OcrResult $ocrResult)
    {
        $ocrResult->load(['digitization', 'digitizationFile']);

        return Inertia::render('admin/ocr-results/show', [
            'ocrResult' => $ocrResult,
        ]);
    }

    public function reprocess(OcrResult $ocrResult)
    {
        $ocrResult->update([
            'status' => 'pending',
            'error_message' => null,
        ]);

        return back()->with('success', 'OCR siap diproses ulang');
    }
}
