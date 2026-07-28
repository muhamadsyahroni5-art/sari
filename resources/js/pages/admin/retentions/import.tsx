import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/retentions' },
    { title: 'JRA', href: '/admin/retentions' },
    { title: 'Import Excel', href: '/admin/retentions/import' },
];

interface Classification {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface MappingItem {
    header: string;
    column_index: number;
    mapped_field: string | null;
}

const FIELD_LABELS: Record<string, string> = {
    kode_klasifikasi: 'Kode Klasifikasi',
    jenis_arsip: 'Jenis Arsip',
    retensi_aktif_tahun: 'Retensi Aktif (Tahun)',
    retensi_inaktif_tahun: 'Retensi Inaktif (Tahun)',
    nasib_akhir: 'Nasib Akhir',
    dasar_pertimbangan: 'Dasar Pertimbangan',
};

const REQUIRED_FIELDS = ['kode_klasifikasi', 'jenis_arsip', 'retensi_aktif_tahun', 'retensi_inaktif_tahun', 'nasib_akhir'];

export default function RetentionsImport({ classifications }: { classifications: Classification[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [step, setStep] = useState<'upload' | 'preview'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [headers, setHeaders] = useState<string[]>([]);
    const [mapping, setMapping] = useState<MappingItem[]>([]);
    const [preview, setPreview] = useState<(string | number | null)[][]>([]);
    const [totalRows, setTotalRows] = useState(0);
    const [filename, setFilename] = useState('');

    function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const selected = e.target.files?.[0];
        if (! selected) return;

        const ext = selected.name.split('.').pop()?.toLowerCase();
        if (ext !== 'xlsx' && ext !== 'xls') {
            setError('Format file harus .xlsx atau .xls');
            return;
        }

        if (selected.size > 10 * 1024 * 1024) {
            setError('Ukuran file maksimal 10MB');
            return;
        }

        setFile(selected);
        setError(null);
        uploadAndPreview(selected);
    }

    async function uploadAndPreview(selectedFile: File) {
        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const response = await fetch('/admin/retentions/import/preview', {
                method: 'POST',
                headers,
                body: formData,
            });

            if (! response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Gagal membaca file');
            }

            const data = await response.json();

            if (data.headers.length === 0) {
                throw new Error('File Excel kosong atau tidak memiliki header');
            }

            setHeaders(data.headers);
            setMapping(data.mapping);
            setPreview(data.preview);
            setTotalRows(data.total_rows);
            setFilename(data.filename);
            setStep('preview');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat membaca file');
        } finally {
            setLoading(false);
        }
    }

    function updateMapping(columnIndex: number, field: string | null) {
        setMapping((prev) =>
            prev.map((m) =>
                m.column_index === columnIndex
                    ? { ...m, mapped_field: field === '' ? null : field }
                    : m,
            ),
        );
    }

    function getMissingRequiredFields(): string[] {
        const mappedFields = mapping.filter((m) => m.mapped_field !== null).map((m) => m.mapped_field);
        return REQUIRED_FIELDS.filter((f) => !mappedFields.includes(f));
    }

    async function handleImport() {
        const missing = getMissingRequiredFields();
        if (missing.length > 0) {
            setError(`Kolom wajib belum dipetakan: ${missing.map((f) => FIELD_LABELS[f]).join(', ')}`);
            return;
        }

        setImporting(true);
        setError(null);

        const formData = new FormData();
        if (file) {
            formData.append('file', file);
        }
        formData.append('mapping', JSON.stringify(mapping.filter((m) => m.mapped_field !== null)));

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const response = await fetch('/admin/retentions/import/process', {
                method: 'POST',
                headers,
                body: formData,
            });

            if (! response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Gagal mengimpor data');
            }

            router.visit('/admin/retentions', {
                preserveScroll: true,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat mengimpor data');
            setImporting(false);
        }
    }

    function handleReset() {
        setStep('upload');
        setFile(null);
        setHeaders([]);
        setMapping([]);
        setPreview([]);
        setTotalRows(0);
        setFilename('');
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Import JRA dari Excel" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/admin/retentions"
                                className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors"
                            >
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:upload-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Import JRA dari Excel</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Unggah file Excel untuk mengimpor data jadwal retensi arsip</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {error && (
                    <div className="border-error/20 bg-error/5 flex items-center gap-3 rounded-lg border p-4">
                        <Icon icon="solar:danger-circle-linear" className="text-error size-5 shrink-0" />
                        <p className="text-error text-sm">{error}</p>
                        <button onClick={() => setError(null)} className="text-error hover:text-error/80 ml-auto">
                            <Icon icon="solar:close-linear" className="size-4" />
                        </button>
                    </div>
                )}

                {step === 'upload' && (
                    <CardBox>
                        <div className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                    <Icon icon="solar:upload-linear" className="text-primary size-5" />
                                </span>
                                <div>
                                    <h2 className="font-semibold">Unggah File Excel</h2>
                                    <p className="text-muted-foreground text-xs">Pilih file Excel (.xlsx/.xls) yang berisi data JRA</p>
                                </div>
                            </div>

                            <div
                                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                                    file ? 'border-success bg-success/5' : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/20'
                                }`}
                            >
                                {loading ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="border-primary size-8 animate-spin rounded-full border-2 border-t-transparent" />
                                        <p className="text-muted-foreground text-sm">Membaca file Excel...</p>
                                    </div>
                                ) : file ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <Icon icon="solar:file-check-linear" className="text-success size-12" />
                                        <div>
                                            <p className="text-foreground font-medium">{file.name}</p>
                                            <p className="text-muted-foreground text-xs">{(file.size / 1024).toFixed(1)} KB</p>
                                        </div>
                                        <button
                                            onClick={handleReset}
                                            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
                                        >
                                            <Icon icon="solar:refresh-linear" className="size-3" />
                                            Ganti file
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3">
                                        <Icon icon="solar:upload-circle-linear" className="text-muted-foreground/50 size-12" />
                                        <div>
                                            <p className="text-foreground font-medium">Klik atau seret file ke sini</p>
                                            <p className="text-muted-foreground text-xs">Format: .xlsx atau .xls (maks. 10MB)</p>
                                        </div>
                                        <label className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer">
                                            <Icon icon="solar:upload-linear" className="size-4" />
                                            Pilih File
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".xlsx,.xls"
                                                className="hidden"
                                                onChange={handleFileSelect}
                                            />
                                        </label>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 flex items-center gap-3">
                                <a
                                    href="/admin/retentions/template/download"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    <Icon icon="solar:download-linear" className="size-4" />
                                    Download Template
                                </a>
                            </div>
                        </div>
                    </CardBox>
                )}

                {step === 'preview' && (
                    <>
                        <CardBox>
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                            <Icon icon="solar:mapping-linear" className="text-primary size-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-semibold">Pemetaan Kolom</h2>
                                            <p className="text-muted-foreground text-xs">
                                                Cocokkan kolom Excel dengan field database
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="bg-muted text-muted-foreground rounded px-2 py-1">{filename}</span>
                                        <span className="text-muted-foreground">•</span>
                                        <span className="text-muted-foreground">{totalRows} baris</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {mapping.map((m) => {
                                        const isRequired = REQUIRED_FIELDS.includes(m.mapped_field || '');
                                        const isAuto = m.mapped_field !== null;

                                        return (
                                            <div key={m.column_index} className="flex items-center gap-3">
                                                <div className="flex-1">
                                                    <div className="bg-muted flex items-center gap-2 rounded-lg px-3 py-2">
                                                        <Icon icon="solar:document-text-linear" className="text-muted-foreground size-4" />
                                                        <span className="text-sm font-medium">{m.header}</span>
                                                        <span className="text-muted-foreground text-xs">(kolom {m.column_index + 1})</span>
                                                    </div>
                                                </div>
                                                <Icon icon="solar:arrow-right-linear" className="text-muted-foreground size-4 shrink-0" />
                                                <div className="flex-1">
                                                    <select
                                                        value={m.mapped_field || ''}
                                                        onChange={(e) => updateMapping(m.column_index, e.target.value)}
                                                        className="border-input bg-background ring-offset-background flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                    >
                                                        <option value="">— Tidak dipetakan —</option>
                                                        {Object.entries(FIELD_LABELS).map(([key, label]) => (
                                                            <option key={key} value={key}>
                                                                {label} {REQUIRED_FIELDS.includes(key) ? '*' : ''}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="w-24 shrink-0">
                                                    {isAuto && (
                                                        <span className="inline-flex items-center gap-1 text-xs text-green-600">
                                                            <Icon icon="solar:check-circle-bold" className="size-3" />
                                                            Auto
                                                        </span>
                                                    )}
                                                    {isRequired && !isAuto && (
                                                        <span className="inline-flex items-center gap-1 text-xs text-red-500">
                                                            <Icon icon="solar:danger-circle-bold" className="size-3" />
                                                            Wajib
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {getMissingRequiredFields().length > 0 && (
                                    <div className="mt-4 border-error/20 bg-error/5 flex items-center gap-2 rounded-lg border p-3">
                                        <Icon icon="solar:warning-bold" className="text-error size-4 shrink-0" />
                                        <p className="text-error text-xs">
                                            Kolom wajib belum dipetakan: {getMissingRequiredFields().map((f) => FIELD_LABELS[f]).join(', ')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardBox>

                        {preview.length > 0 && (
                            <CardBox>
                                <div className="p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                            <Icon icon="solar:eye-linear" className="text-primary size-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-semibold">Preview Data</h2>
                                            <p className="text-muted-foreground text-xs">10 baris pertama dari file Excel</p>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-ld border-b">
                                                    <th className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">#</th>
                                                    {mapping
                                                        .filter((m) => m.mapped_field !== null)
                                                        .map((m) => (
                                                            <th key={m.column_index} className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">
                                                                {FIELD_LABELS[m.mapped_field!]}
                                                            </th>
                                                        ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-ld divide-y">
                                                {preview.map((row, i) => (
                                                    <tr key={i} className="hover:bg-muted/20 transition-colors">
                                                        <td className="text-muted-foreground px-4 py-2.5 text-xs">{i + 1}</td>
                                                        {mapping
                                                            .filter((m) => m.mapped_field !== null)
                                                            .map((m) => (
                                                                <td key={m.column_index} className="px-4 py-2.5">
                                                                    {row[m.column_index] ?? <span className="text-muted-foreground italic">kosong</span>}
                                                                </td>
                                                            ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </CardBox>
                        )}

                        <CardBox>
                            <div className="border-ld flex items-center gap-3 border-t px-6 py-4">
                                <button
                                    onClick={handleImport}
                                    disabled={importing || getMissingRequiredFields().length > 0}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <Icon icon="solar:upload-linear" className="size-4" />
                                    {importing ? 'Mengimpor...' : `Import ${totalRows} Data`}
                                </button>
                                <button
                                    onClick={handleReset}
                                    disabled={importing}
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    Batal
                                </button>
                            </div>
                        </CardBox>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
