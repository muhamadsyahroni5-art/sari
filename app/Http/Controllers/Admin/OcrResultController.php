<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OcrResult;
use Inertia\Inertia;

class OcrResultController extends Controller
{
    public function index()
    {
        $query = OcrResult::with(['digitization', 'digitizationFile']);

        if ($search = request('search')) {
            $query->whereHas('digitization', fn ($q) => $q->where('nomor_register', 'like', "%{$search}%"))
                ->orWhereHas('digitization.archive', fn ($q) => $q->where('judul_arsip', 'like', "%{$search}%"));
        }

        if ($status = request('status')) {
            $query->where('status', $status);
        }

        $ocrResults = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $stats = [
            'total' => OcrResult::count(),
            'selesai' => OcrResult::where('status', 'selesai')->count(),
            'pending' => OcrResult::where('status', 'pending')->count(),
            'gagal' => OcrResult::where('status', 'gagal')->count(),
        ];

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
