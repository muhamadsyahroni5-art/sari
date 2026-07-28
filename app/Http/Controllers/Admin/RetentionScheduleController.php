<?php

namespace App\Http\Controllers\Admin;

use App\Enums\RetentionFinalAction;
use App\Http\Controllers\Controller;
use App\Models\ArchiveClassification;
use App\Models\RetentionSchedule;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;

class RetentionScheduleController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $this->authorize('viewAny', RetentionSchedule::class);
        $query = RetentionSchedule::with('classification');

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('jenis_arsip', 'like', "%{$search}%")
                    ->orWhereHas('classification', fn ($cq) => $cq
                        ->where('nama_klasifikasi', 'like', "%{$search}%")
                        ->orWhere('kode_klasifikasi', 'like', "%{$search}%")
                    );
            });
        }

        if (request()->has('is_active') && request('is_active') !== '') {
            $query->where('is_active', request('is_active'));
        }

        if (request()->has('nasib_akhir') && request('nasib_akhir') !== '') {
            $query->where('nasib_akhir', request('nasib_akhir'));
        }

        if (request()->boolean('duplicates')) {
            $duplicates = RetentionSchedule::select('kode_klasifikasi', 'jenis_arsip')
                ->groupBy('kode_klasifikasi', 'jenis_arsip')
                ->havingRaw('COUNT(*) > 1')
                ->get()
                ->map(fn ($r) => $r->kode_klasifikasi.'::'.$r->jenis_arsip);

            $query->whereIn(
                \DB::raw("CONCAT(kode_klasifikasi, '::', jenis_arsip)"),
                $duplicates
            );
        }

        $retentions = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $totalRetentions = RetentionSchedule::count();
        $activeRetentions = RetentionSchedule::where('is_active', true)->count();
        $inactiveRetentions = RetentionSchedule::where('is_active', false)->count();
        $musnahRetentions = RetentionSchedule::where('nasib_akhir', 'musnah')->count();
        $permanenRetentions = RetentionSchedule::where('nasib_akhir', 'permanen')->count();
        $dinilaiKembaliRetentions = RetentionSchedule::where('nasib_akhir', 'dinilai_kembali')->count();
        $totalClassifications = ArchiveClassification::count();

        return Inertia::render('admin/retentions/index', [
            'retentions' => $retentions,
            'stats' => [
                'total_retentions' => $totalRetentions,
                'active_retentions' => $activeRetentions,
                'inactive_retentions' => $inactiveRetentions,
                'musnah_retentions' => $musnahRetentions,
                'permanen_retentions' => $permanenRetentions,
                'dinilai_kembali_retentions' => $dinilaiKembaliRetentions,
                'total_classifications' => $totalClassifications,
            ],
            'filters' => request()->only(['search', 'is_active', 'duplicates', 'nasib_akhir']),
        ]);
    }

    public function show(RetentionSchedule $retention)
    {
        $this->authorize('view', $retention);
        $retention->load('classification');
        $archiveCount = $retention->archives()->count();
        $archives = $retention->archives()->with('unit')->latest()->take(10)->get();

        return Inertia::render('admin/retentions/show', [
            'retention' => $retention,
            'stats' => [
                'archive_count' => $archiveCount,
            ],
            'archives' => $archives,
        ]);
    }

    public function create()
    {
        $this->authorize('create', RetentionSchedule::class);

        return Inertia::render('admin/retentions/create', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', RetentionSchedule::class);
        $validValues = implode(',', array_map(fn ($case) => $case->value, RetentionFinalAction::cases()));

        $data = $request->validate([
            'classification_id' => 'required|exists:archive_classifications,id',
            'jenis_arsip' => 'required|string|max:100',
            'retensi_aktif_tahun' => 'required|integer|min:0',
            'retensi_inaktif_tahun' => 'required|integer|min:0',
            'nasib_akhir' => 'required|string|in:'.$validValues,
            'dasar_pertimbangan' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($data['retensi_aktif_tahun'] + $data['retensi_inaktif_tahun'] === 0) {
            return back()->withErrors(['retensi_aktif_tahun' => 'Total masa retensi (aktif + inaktif) minimal 1 tahun'])->withInput();
        }

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $classification = ArchiveClassification::findOrFail($data['classification_id']);
        $data['kode_klasifikasi'] = $classification->kode_klasifikasi;

        $retention = RetentionSchedule::create($data);
        $this->activityLog->log('create', 'retentions', $retention);

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil ditambahkan');
    }

    public function edit(RetentionSchedule $retention)
    {
        $this->authorize('update', $retention);
        $retention->load('classification');

        return Inertia::render('admin/retentions/edit', [
            'retention' => $retention,
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
        ]);
    }

    public function update(Request $request, RetentionSchedule $retention)
    {
        $this->authorize('update', $retention);
        $validValues = implode(',', array_map(fn ($case) => $case->value, RetentionFinalAction::cases()));

        $data = $request->validate([
            'classification_id' => 'required|exists:archive_classifications,id',
            'jenis_arsip' => 'required|string|max:100',
            'retensi_aktif_tahun' => 'required|integer|min:0',
            'retensi_inaktif_tahun' => 'required|integer|min:0',
            'nasib_akhir' => 'required|string|in:'.$validValues,
            'dasar_pertimbangan' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if ($data['retensi_aktif_tahun'] + $data['retensi_inaktif_tahun'] === 0) {
            return back()->withErrors(['retensi_aktif_tahun' => 'Total masa retensi (aktif + inaktif) minimal 1 tahun'])->withInput();
        }

        if (! isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $classification = ArchiveClassification::findOrFail($data['classification_id']);
        $data['kode_klasifikasi'] = $classification->kode_klasifikasi;

        $retention->update($data);
        $this->activityLog->log('update', 'retentions', $retention);

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil diperbarui');
    }

    public function destroy(RetentionSchedule $retention)
    {
        $this->authorize('delete', $retention);
        if ($retention->archives()->exists()) {
            return back()->with('error', 'Tidak dapat menghapus JRA yang masih digunakan oleh arsip');
        }

        $this->activityLog->log('delete', 'retentions', $retention);
        $retention->delete();

        return redirect()->route('admin.retentions.index')
            ->with('success', 'JRA berhasil dihapus');
    }

    public function import()
    {
        $this->authorize('create', RetentionSchedule::class);

        return Inertia::render('admin/retentions/import', [
            'classifications' => ArchiveClassification::where('is_active', true)->get(),
        ]);
    }

    public function previewImport(Request $request)
    {
        $this->authorize('create', RetentionSchedule::class);

        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240',
        ]);

        $file = $request->file('file');
        $tempPath = storage_path('app/temp/'.$file->getClientOriginalName());

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $file->move(storage_path('app/temp'), $file->getClientOriginalName());

        $reader = new Reader;
        $reader->open($tempPath);

        $headers = [];
        $rows = [];
        $rowIndex = 0;

        foreach ($reader->getSheetIterator() as $sheet) {
            foreach ($sheet->getRowIterator() as $row) {
                $cells = $row->toArray();

                if ($rowIndex === 0) {
                    $headers = array_map(fn ($h) => trim((string) ($h ?? '')), $cells);
                } else {
                    $rows[] = $cells;
                }

                $rowIndex++;

                if ($rowIndex > 51) {
                    break 2;
                }
            }
        }

        $reader->close();
        @unlink($tempPath);

        $fieldMap = [
            'kode_klasifikasi' => ['kode klasifikasi', 'kode_klasifikasi', 'kodeklasifikasi', 'kode', 'code', 'classification code'],
            'jenis_arsip' => ['jenis arsip', 'jenis_arsip', 'jenisarsip', 'jenis', 'type', 'archive type'],
            'retensi_aktif_tahun' => ['retensi aktif', 'retensi_aktif_tahun', 'retensiaktif', 'retensi aktif (tahun)', 'retensi aktif tahun', 'masa retensi aktif', 'active retention', 'retensi aktif (thn)'],
            'retensi_inaktif_tahun' => ['retensi inaktif', 'retensi_inaktif_tahun', 'retensiinaktif', 'retensi inaktif (tahun)', 'retensi inaktif tahun', 'masa retensi inaktif', 'inactive retention', 'retensi inaktif (thn)'],
            'nasib_akhir' => ['nasib akhir', 'nasib_akhir', 'nasibakhir', 'final action', 'nasib akhir arsip'],
            'dasar_pertimbangan' => ['dasar pertimbangan', 'dasar_pertimbangan', 'dasarpertimbangan', 'dasar', 'basis', 'reason'],
        ];

        $mapping = [];
        foreach ($headers as $index => $header) {
            $lower = strtolower($header);
            $mapped = null;

            foreach ($fieldMap as $field => $aliases) {
                if (in_array($lower, $aliases)) {
                    $mapped = $field;
                    break;
                }
            }

            $mapping[] = [
                'header' => $header,
                'column_index' => $index,
                'mapped_field' => $mapped,
            ];
        }

        $previewRows = array_slice($rows, 0, 10);

        return response()->json([
            'headers' => $headers,
            'mapping' => $mapping,
            'preview' => $previewRows,
            'total_rows' => count($rows) + ($rowIndex > 51 ? 50 : 0),
            'filename' => $file->getClientOriginalName(),
        ]);
    }

    public function processImport(Request $request)
    {
        $this->authorize('create', RetentionSchedule::class);

        if (is_string($request->input('mapping'))) {
            $request->merge(['mapping' => json_decode($request->input('mapping'), true)]);
        }

        $validValues = implode(',', array_map(fn ($case) => $case->value, RetentionFinalAction::cases()));

        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240',
            'mapping' => 'required|array',
            'mapping.*.column_index' => 'required|integer',
            'mapping.*.mapped_field' => 'nullable|string|in:kode_klasifikasi,jenis_arsip,retensi_aktif_tahun,retensi_inaktif_tahun,nasib_akhir,dasar_pertimbangan',
        ]);

        $file = $request->file('file');
        $tempPath = storage_path('app/temp/'.$file->getClientOriginalName());

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $file->move(storage_path('app/temp'), $file->getClientOriginalName());

        $mapping = collect($request->input('mapping'))
            ->filter(fn ($m) => $m['mapped_field'] !== null)
            ->keyBy('mapped_field')
            ->map(fn ($m) => $m['column_index']);

        $reader = new Reader;
        $reader->open($tempPath);

        $skipped = 0;
        $imported = 0;
        $errors = [];
        $rowIndex = 0;

        foreach ($reader->getSheetIterator() as $sheet) {
            foreach ($sheet->getRowIterator() as $row) {
                $cells = $row->toArray();

                if ($rowIndex === 0) {
                    $rowIndex++;

                    continue;
                }

                $data = [
                    'jenis_arsip' => $cells[$mapping->get('jenis_arsip')] ?? null,
                    'retensi_aktif_tahun' => $cells[$mapping->get('retensi_aktif_tahun')] ?? null,
                    'retensi_inaktif_tahun' => $cells[$mapping->get('retensi_inaktif_tahun')] ?? null,
                    'nasib_akhir' => $cells[$mapping->get('nasib_akhir')] ?? null,
                    'dasar_pertimbangan' => $cells[$mapping->get('dasar_pertimbangan')] ?? null,
                    'is_active' => true,
                ];

                $kodeKlasifikasi = $cells[$mapping->get('kode_klasifikasi')] ?? null;

                if (empty($data['jenis_arsip']) && empty($kodeKlasifikasi)) {
                    $skipped++;
                    $rowIndex++;

                    continue;
                }

                $classification = null;
                if ($kodeKlasifikasi) {
                    $classification = ArchiveClassification::where('kode_klasifikasi', trim((string) $kodeKlasifikasi))->first();
                }

                if (! $classification) {
                    $errors[] = "Baris {$rowIndex}: Kode klasifikasi '{$kodeKlasifikasi}' tidak ditemukan";
                    $skipped++;
                    $rowIndex++;

                    continue;
                }

                $data['classification_id'] = $classification->id;
                $data['kode_klasifikasi'] = $classification->kode_klasifikasi;

                $data['retensi_aktif_tahun'] = (int) ($data['retensi_aktif_tahun'] ?? 0);
                $data['retensi_inaktif_tahun'] = (int) ($data['retensi_inaktif_tahun'] ?? 0);

                $nasibValue = strtolower(trim((string) ($data['nasib_akhir'] ?? '')));
                $nasibMap = [
                    'musnah' => 'musnah', 'destroy' => 'musnah', 'hancurkan' => 'musnah',
                    'permanen' => 'permanen', 'permanent' => 'permanen', 'tetap' => 'permanen',
                    'dinilai kembali' => 'dinilai_kembali', 'dinilai_kembali' => 'dinilai_kembali', 'reappraisal' => 'dinilai_kembali',
                ];
                $data['nasib_akhir'] = $nasibMap[$nasibValue] ?? null;

                if (! $data['nasib_akhir'] || ! in_array($data['nasib_akhir'], array_column(RetentionFinalAction::cases(), 'value'))) {
                    $errors[] = "Baris {$rowIndex}: Nasib akhir '{$data['nasib_akhir']}' tidak valid (gunakan: musnah/permanen/dinilai_kembali)";
                    $skipped++;
                    $rowIndex++;

                    continue;
                }

                if ($data['retensi_aktif_tahun'] + $data['retensi_inaktif_tahun'] < 1) {
                    $errors[] = "Baris {$rowIndex}: Total retensi minimal 1 tahun";
                    $skipped++;
                    $rowIndex++;

                    continue;
                }

                RetentionSchedule::create($data);
                $imported++;
                $rowIndex++;
            }
        }

        $reader->close();
        @unlink($tempPath);

        $this->activityLog->log('import', 'retentions', null, 'Import JRA from Excel', null, [
            'imported' => $imported,
            'skipped' => $skipped,
            'errors_count' => count($errors),
        ]);

        return redirect()->route('admin.retentions.index')->with('success', "Import selesai: {$imported} data berhasil, {$skipped} dilewati".(count($errors) > 0 ? '. '.count($errors).' error' : ''));
    }

    public function downloadTemplate()
    {
        $this->authorize('create', RetentionSchedule::class);

        $filename = 'template-jra-'.now()->format('Y-m-d').'.xlsx';
        $tempPath = storage_path('app/temp/'.$filename);

        if (! is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $writer = new Writer;
        $writer->openToFile($tempPath);

        $headerStyle = (new Style)->setFontBold();
        $writer->addRow(Row::fromValues([
            'Kode Klasifikasi',
            'Jenis Arsip',
            'Retensi Aktif (Tahun)',
            'Retensi Inaktif (Tahun)',
            'Nasib Akhir',
            'Dasar Pertimbangan',
        ], $headerStyle));

        $classifications = ArchiveClassification::where('is_active', true)->take(3)->get();
        foreach ($classifications as $c) {
            $writer->addRow(Row::fromValues([
                $c->kode_klasifikasi,
                'Contoh jenis arsip',
                5,
                5,
                'musnah',
                'Contoh dasar pertimbangan',
            ]));
        }

        $writer->close();

        return response()->download($tempPath, $filename)->deleteFileAfterSend(true);
    }
}
