<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveFile;
use App\Models\ArchiveVersion;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ArchiveFileController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function upload(Request $request, Archive $archive)
    {
        $this->authorize('create', ArchiveFile::class);

        $validated = $request->validate([
            'file' => 'required|file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png,tiff|max:102400',
            'nama_file' => 'nullable|string|max:255',
            'is_primary' => 'nullable|boolean',
            'urutan' => 'nullable|integer|min:0',
        ]);

        $file = $request->file('file');
        $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $extension = $file->getClientOriginalExtension();
        $storedName = now()->format('Ymd_His').'_'.$originalName.($extension ? '.'.$extension : '');
        $filePath = $file->storeAs('archives/'.$archive->id, $storedName);
        $lastUrutan = $archive->files()->max('urutan');

        $archiveFile = $archive->files()->create([
            'nama_file' => $validated['nama_file'] ?? $file->getClientOriginalName(),
            'file_path' => $filePath,
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'file_hash' => hash_file('sha256', $file->getRealPath()),
            'original_name' => $file->getClientOriginalName(),
            'disk' => config('filesystems.default'),
            'is_primary' => $validated['is_primary'] ?? ($lastUrutan === null),
            'urutan' => $validated['urutan'] ?? ($lastUrutan !== null ? $lastUrutan + 1 : 0),
            'uploaded_by' => auth()->id(),
        ]);

        $this->activityLog->log('upload', 'archive_files', $archiveFile, 'File uploaded to archive '.$archive->nomor_arsip);

        if ($request->wantsJson()) {
            return response()->json(['message' => 'File berhasil diunggah']);
        }

        return back()->with('success', 'File berhasil diunggah');
    }

    public function destroy(ArchiveFile $archiveFile)
    {
        $this->authorize('delete', $archiveFile);

        $archiveFile->load('archive');

        Storage::disk($archiveFile->disk ?? config('filesystems.default'))
            ->delete($archiveFile->file_path);

        $archiveFile->delete();

        $this->activityLog->log('delete', 'archive_files', $archiveFile, 'File deleted from archive');

        return back()->with('success', 'File berhasil dihapus');
    }

    public function download(ArchiveFile $archiveFile)
    {
        $this->authorize('download', $archiveFile);

        $disk = $archiveFile->disk ?? config('filesystems.default');

        if (! Storage::disk($disk)->exists($archiveFile->file_path)) {
            return back()->with('error', 'File fisik tidak ditemukan di penyimpanan.');
        }

        $archiveFile->load('archive');

        $this->activityLog->log('download', 'archive_files', $archiveFile, 'File downloaded');

        return response()->download(Storage::disk($disk)->path($archiveFile->file_path), $archiveFile->original_name);
    }

    public function view(ArchiveFile $archiveFile)
    {
        $this->authorize('download', $archiveFile);

        $disk = $archiveFile->disk ?? config('filesystems.default');

        if (! Storage::disk($disk)->exists($archiveFile->file_path)) {
            return back()->with('error', 'File fisik tidak ditemukan di penyimpanan. Upload ulang file tersebut.');
        }

        return response()->file(Storage::disk($disk)->path($archiveFile->file_path), [
            'Content-Type' => $archiveFile->mime_type,
            'Content-Disposition' => 'inline; filename="'.$archiveFile->original_name.'"',
        ]);
    }

    public function versions(Archive $archive)
    {
        $archive->load(['files']);

        return Inertia::render('admin/archives/files', [
            'archive' => $archive,
        ]);
    }

    public function restoreVersion(ArchiveFile $archiveFile)
    {
        $this->authorize('restoreVersion', $archiveFile);

        $archiveFile->load('archive');

        DB::transaction(function () use ($archiveFile) {
            $lastVersion = $archiveFile->versions()->lockForUpdate()->max('versi');

            ArchiveVersion::create([
                'archive_file_id' => $archiveFile->id,
                'versi' => ($lastVersion ?? 0) + 1,
                'file_path' => $archiveFile->file_path,
                'file_hash' => $archiveFile->file_hash,
                'file_size' => $archiveFile->file_size,
                'catatan_perubahan' => 'Restored version from file',
                'created_by' => auth()->id(),
            ]);
        });

        $this->activityLog->log('restore_version', 'archive_files', $archiveFile, 'Version restored for archive file');

        return back()->with('success', 'Versi berhasil dipulihkan');
    }
}
