import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, FileText, Plus, RefreshCw, Scan, XCircle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Quality Control', href: '/admin/digitizations/qc' },
];

interface Archive {
    judul_arsip: string;
    nomor_arsip: string;
}
interface DigitizationFile {
    id: number;
    original_name: string;
    mime_type: string;
    file_size: number;
}
interface OcrResult {
    id: number;
    status: string;
    confidence_score: number | null;
    extracted_text: string | null;
}
interface QualityControl {
    id: number;
    status: string;
    notes: string | null;
    created_at: string;
    user: { name: string } | null;
}

interface Digitization {
    id: number;
    nomor_register: string;
    status: string;
    archive: Archive | null;
    files: DigitizationFile[];
    ocrResults: OcrResult[];
    qualityControls: QualityControl[];
}

export default function DigitizationQc({ digitization }: { digitization: Digitization }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const { data, setData, post, processing, errors } = useForm({
        status: 'lolos',
        notes: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(`/admin/digitizations/${digitization.id}/qc`);
    }

    function handleReprocess() {
        router.post(`/admin/digitizations/${digitization.id}/reprocess`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Quality Control Digitasi" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/digitizations"
                        className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Quality Control</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">Review kualitas hasil digitasi</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-6">
                        <div className="glass-strong rounded-xl p-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Scan className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Informasi Digitasi</p>
                                    <p className="text-muted-foreground text-xs">Detail registrasi digitasi</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-4">
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">No. Register</p>
                                    <p className="font-mono text-sm font-medium">{digitization.nomor_register}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Arsip</p>
                                    <p className="text-sm font-medium">{digitization.archive?.judul_arsip ?? '-'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nomor Arsip</p>
                                    <p className="text-sm font-medium">{digitization.archive?.nomor_arsip ?? '-'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Status</p>
                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            digitization.status === 'selesai'
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                : digitization.status === 'diproses'
                                                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                                  : digitization.status === 'ditolak'
                                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                        }`}
                                    >
                                        {digitization.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="glass-strong rounded-xl p-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <FileText className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">File</p>
                                    <p className="text-muted-foreground text-xs">File hasil digitasi</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-2">
                                {digitization.files.length > 0 ? (
                                    digitization.files.map((file) => (
                                        <div key={file.id} className="bg-muted/50 flex items-center gap-3 rounded-lg px-4 py-2.5">
                                            <p className="text-sm font-medium">{file.original_name}</p>
                                            <p className="text-muted-foreground ml-auto text-xs">{(file.file_size / 1024).toFixed(1)} KB</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground text-sm italic">Tidak ada file</p>
                                )}
                            </div>
                        </div>

                        <div className="glass-strong rounded-xl p-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Scan className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Hasil OCR</p>
                                    <p className="text-muted-foreground text-xs">Teks hasil ekstraksi OCR</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-3">
                                {digitization.ocrResults.length > 0 ? (
                                    digitization.ocrResults.map((ocr) => (
                                        <div key={ocr.id} className="bg-muted/50 rounded-lg p-4">
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        ocr.status === 'selesai'
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                            : ocr.status === 'gagal'
                                                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                                              : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                    }`}
                                                >
                                                    {ocr.status}
                                                </span>
                                                {ocr.confidence_score !== null && (
                                                    <span className="text-muted-foreground text-xs">
                                                        Confidence: {(ocr.confidence_score * 100).toFixed(1)}%
                                                    </span>
                                                )}
                                            </div>
                                            {ocr.extracted_text && (
                                                <p className="text-muted-foreground mt-2 max-h-20 overflow-y-auto text-xs">{ocr.extracted_text}</p>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground text-sm italic">Belum ada hasil OCR</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="glass-strong rounded-xl p-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                    <Plus className="text-primary size-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Form Quality Control</p>
                                    <p className="text-muted-foreground text-xs">Input hasil review kualitas</p>
                                </div>
                            </div>
                            <form onSubmit={submit} className="mt-6 space-y-6">
                                <div className="space-y-2">
                                    <label htmlFor="status" className="text-sm font-medium">
                                        Status QC
                                    </label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    >
                                        <option value="lolos">Lolos</option>
                                        <option value="perbaikan">Perlu Perbaikan</option>
                                        <option value="ditolak">Ditolak</option>
                                    </select>
                                    {errors.status && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.status}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="notes" className="text-sm font-medium">
                                        Catatan
                                    </label>
                                    <textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        rows={5}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Catatan quality control"
                                    />
                                    {errors.notes && (
                                        <p className="flex items-center gap-1 text-xs text-red-500">
                                            <span className="inline-block size-1 rounded-full bg-red-500" />
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                                    >
                                        {data.status === 'lolos' ? <CheckCircle className="size-4" /> : <XCircle className="size-4" />}
                                        {processing ? 'Menyimpan...' : 'Submit QC'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleReprocess}
                                        className="border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all active:scale-95"
                                    >
                                        <RefreshCw className="size-4" />
                                        Reprocess
                                    </button>
                                </div>
                            </form>
                        </div>

                        {digitization.qualityControls.length > 0 && (
                            <div className="glass-strong rounded-xl p-6">
                                <div className="flex items-center gap-3 border-b pb-4">
                                    <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                                        <FileText className="text-primary size-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Riwayat QC</p>
                                        <p className="text-muted-foreground text-xs">Riwayat pengecekan kualitas</p>
                                    </div>
                                </div>
                                <div className="mt-6 space-y-3">
                                    {digitization.qualityControls.map((qc) => (
                                        <div key={qc.id} className="bg-muted/50 rounded-lg p-4 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        qc.status === 'lolos'
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                            : qc.status === 'perbaikan'
                                                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                                    }`}
                                                >
                                                    {qc.status}
                                                </span>
                                                <span className="text-muted-foreground text-xs">{formatDateTime(qc.created_at)}</span>
                                            </div>
                                            {qc.notes && <p className="text-muted-foreground mt-1 text-xs">{qc.notes}</p>}
                                            {qc.user && <p className="text-muted-foreground mt-1 text-xs">oleh: {qc.user.name}</p>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
