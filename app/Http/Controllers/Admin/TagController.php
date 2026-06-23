<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Archive;
use App\Models\ArchiveTag;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TagController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', ArchiveTag::class);
        $query = ArchiveTag::query();

        if ($search = request('search')) {
            $query->where('nama_tag', 'like', "%{$search}%");
        }

        $tags = $query->orderBy('nama_tag')
            ->paginate(20)->withQueryString();

        $totalTags = ArchiveTag::count();
        $totalArchives = Archive::count();

        return Inertia::render('admin/tags/index', [
            'tags' => $tags,
            'stats' => [
                'total_tags' => $totalTags,
                'total_archives' => $totalArchives,
            ],
            'filters' => request()->only(['search']),
        ]);
    }

    public function show(ArchiveTag $archiveTag)
    {
        $this->authorize('view', $archiveTag);
        $archiveCount = $archiveTag->archives()->visibleForUser()->count();
        $archives = $archiveTag->archives()->visibleForUser()->select(['archives.id', 'judul_arsip', 'nomor_arsip', 'kode_klasifikasi', 'kode_unit', 'tahun'])
            ->with(['classification' => fn ($q) => $q->select(['kode_klasifikasi', 'nama_klasifikasi']), 'unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit'])])
            ->latest('archives.created_at')->take(10)->get();

        return Inertia::render('admin/tags/show', [
            'tag' => $archiveTag,
            'stats' => [
                'archive_count' => $archiveCount,
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', ArchiveTag::class);

        return Inertia::render('admin/tags/create');
    }

    public function store(Request $request)
    {
        $this->authorize('create', ArchiveTag::class);
        $validated = $request->validate([
            'nama_tag' => 'required|string|max:255|unique:archive_tags,nama_tag',
        ]);

        $tag = ArchiveTag::create([
            'nama_tag' => $validated['nama_tag'],
            'slug' => Str::slug($validated['nama_tag']),
        ]);

        $this->activityLog->log('create', 'archive_tags', $tag, 'Tag '.$tag->nama_tag.' created');

        return redirect()->route('admin.tags.index')
            ->with('success', 'Tag berhasil ditambahkan');
    }

    public function edit(ArchiveTag $archiveTag)
    {
        $this->authorize('update', $archiveTag);

        return Inertia::render('admin/tags/edit', [
            'tag' => $archiveTag,
        ]);
    }

    public function update(Request $request, ArchiveTag $archiveTag)
    {
        $this->authorize('update', $archiveTag);
        $validated = $request->validate([
            'nama_tag' => 'required|string|max:255|unique:archive_tags,nama_tag,'.$archiveTag->id,
        ]);

        $old = $archiveTag->toArray();
        $archiveTag->update([
            'nama_tag' => $validated['nama_tag'],
            'slug' => Str::slug($validated['nama_tag']),
        ]);

        $this->activityLog->log('update', 'archive_tags', $archiveTag, 'Tag updated', $old, $archiveTag->toArray());

        return redirect()->route('admin.tags.index')
            ->with('success', 'Tag berhasil diperbarui');
    }

    public function destroy(ArchiveTag $archiveTag)
    {
        $this->authorize('delete', $archiveTag);
        if ($archiveTag->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus tag yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'archive_tags', $archiveTag, 'Tag '.$archiveTag->nama_tag.' deleted');
        $archiveTag->delete();

        return redirect()->route('admin.tags.index')
            ->with('success', 'Tag berhasil dihapus');
    }
}
