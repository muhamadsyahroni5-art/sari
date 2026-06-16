import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, FileText } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/ocr-results' },
    { title: 'OCR Results', href: '/admin/ocr-results' },
    { title: 'Detail', href: '' },
];

interface DigitizationArchive {
    archive: { judul_arsip: string; nomor_arsip: string } | null;
    nomor_register: string;
}

interface OcrResult {
    id: number;
    status: string;
    confidence_score: number | null;
    extracted_text: string | null;
    raw_output: string | null;
    processing_time: number | null;
    model_used: string | null;
    error_message: string | null;
    created_at: string;
    updated_at: string;
    digitization: DigitizationArchive | null;
}

export default function OcrResultsShow({ ocrResult }: { ocrResult: OcrResult }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail OCR" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/ocr-results" className="hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold tracking-tight">Detail OCR</h1>
                        <p className="text-muted-foreground text-sm">Hasil pengenalan teks secara detail</p>
                    </div>
                </div>

                <FlashMessages success={undefined} error={undefined} />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-1">
                        <div className="glass-strong rounded-xl p-6">
                            <div className="mb-4 flex items-center gap-2 text-lg font-semibold">
                                <FileText className="size-5" />
                                Informasi
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-muted-foreground text-xs">Status</p>
                                    <span
                                        className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            ocrResult.status === 'selesai'
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                : ocrResult.status === 'gagal'
                                                  ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                                                  : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                                        }`}
                                    >
                                        {ocrResult.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Confidence Score</p>
                                    <p className="text-sm font-medium">
                                        {ocrResult.confidence_score !== null ? `${(ocrResult.confidence_score * 100).toFixed(2)}%` : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Model</p>
                                    <p className="text-sm font-medium">{ocrResult.model_used ?? '-'}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Processing Time</p>
                                    <p className="text-sm font-medium">
                                        {ocrResult.processing_time !== null ? `${ocrResult.processing_time}s` : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Dibuat</p>
                                    <p className="text-sm font-medium">{ocrResult.created_at}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Arsip</p>
                                    <p className="text-sm font-medium">{ocrResult.digitization?.archive?.judul_arsip ?? '-'}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">No. Register Digitasi</p>
                                    <p className="text-sm font-medium">{ocrResult.digitization?.nomor_register ?? '-'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 lg:col-span-2">
                        {ocrResult.error_message && (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
                                <h2 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-300">Error Message</h2>
                                <p className="font-mono text-xs text-red-600 dark:text-red-400">{ocrResult.error_message}</p>
                            </div>
                        )}

                        {ocrResult.extracted_text && (
                            <div className="glass-strong rounded-xl p-6">
                                <h2 className="mb-4 text-lg font-semibold">Extracted Text</h2>
                                <pre className="bg-muted max-h-96 overflow-y-auto rounded-lg p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                                    {ocrResult.extracted_text}
                                </pre>
                            </div>
                        )}

                        {ocrResult.raw_output && (
                            <div className="glass-strong rounded-xl p-6">
                                <h2 className="mb-4 text-lg font-semibold">Raw Output</h2>
                                <pre className="bg-muted max-h-64 overflow-y-auto rounded-lg p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                                    {ocrResult.raw_output}
                                </pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
