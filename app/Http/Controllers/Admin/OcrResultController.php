<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OcrResult;
use Inertia\Inertia;

class OcrResultController extends Controller
{
    public function index()
    {
        $ocrResults = OcrResult::with(['digitization', 'digitizationFile'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/ocr-results/index', [
            'ocrResults' => $ocrResults,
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
