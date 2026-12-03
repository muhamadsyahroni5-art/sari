import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { FileText, Printer, Scan } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Berita Acara', href: '/admin/digitizations/report' },
];

interface Archive {
    judul_arsip: string;
    nomor_arsip: string;
    uraian: string | null;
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
    created_at: string;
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
    catatan: string | null;
    created_at: string;
    updated_at: string;
    archive: Archive | null;
    files: DigitizationFile[];
    ocrResults: OcrResult[];
    qualityControls: QualityControl[];
    creator: { name: string } | null;
}

export default function DigitizationReport({ digitization }: { digitization: Digitization }) {
    function handlePrint() {
        window.print();
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Berita Acara Digitasi" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="no-print flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Berita Acara Digitasi</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">Dokumen berita acara hasil digitasi</p>
                    </div>
                    <button
                        onClick={handlePrint}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                    >
                        <Printer className="size-4" />
                        Cetak
                    </button>
                    <a
                        href={`/admin/digitizations/${digitization.id}/berita-acara`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-input hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
                    >
                        <FileText className="size-4" />
                        Unduh PDF
                    </a>
                </div>

                <style>{`@media print { .no-print { display: none !important; } body { font-size: 12pt; } }`}</style>

                <div className="glass-strong rounded-xl p-8">
                    <div className="mb-8 text-center">
                        <div className="bg-primary/10 mx-auto mb-3 flex size-12 items-center justify-center rounded-xl">
                            <Scan className="text-primary size-6" />
                        </div>
                        <h2 className="text-xl font-bold uppercase">Berita Acara Digitasi</h2>
                        <p className="text-muted-foreground mt-1 text-sm">No. Register: {digitization.nomor_register}</p>
                    </div>

                    <div className="mb-8 space-y-4">
                        <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-4" />
                            </div>
                            <p className="text-base font-semibold">A. Informasi Arsip</p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nama Arsip</p>
                                <p className="font-medium">{digitization.archive?.judul_arsip ?? '-'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Nomor Arsip</p>
                                <p className="font-medium">{digitization.archive?.nomor_arsip ?? '-'}</p>
                            </div>
                            {digitization.archive?.uraian && (
                                <div className="space-y-1 sm:col-span-2">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Uraian</p>
                                    <p className="font-medium">{digitization.archive.uraian}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mb-8 space-y-4">
                        <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-4" />
                            </div>
                            <p className="text-base font-semibold">B. File Digital</p>
                        </div>
                        {digitization.files.length > 0 ? (
                            <div className="glass-strong overflow-hidden rounded-lg">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="bg-muted/30 border-b">
                                            <th className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">No</th>
                                            <th className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">
                                                Nama File
                                            </th>
                                            <th className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">Tipe</th>
                                            <th className="text-muted-foreground px-4 py-2.5 text-xs font-semibold tracking-wider uppercase">
                                                Ukuran
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {digitization.files.map((file, i) => (
                                            <tr key={file.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-4 py-2.5">{i + 1}</td>
                                                <td className="px-4 py-2.5 font-medium">{file.original_name}</td>
                                                <td className="text-muted-foreground px-4 py-2.5">{file.mime_type}</td>
                                                <td className="text-muted-foreground px-4 py-2.5">{(file.file_size / 1024).toFixed(1)} KB</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-sm italic">Tidak ada file</p>
                        )}
                    </div>

                    <div className="mb-8 space-y-4">
                        <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                <Scan className="text-primary size-4" />
                            </div>
                            <p className="text-base font-semibold">C. Hasil OCR</p>
                        </div>
                        {digitization.ocrResults.length > 0 ? (
                            <div className="space-y-3">
                                {digitization.ocrResults.map((ocr) => (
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
                                            <div className="text-muted-foreground text-xs">
                                                <span>
                                                    Confidence: {ocr.confidence_score !== null ? `${(ocr.confidence_score * 100).toFixed(1)}%` : '-'}
                                                </span>
                                                <span className="ml-3">{formatDateTime(ocr.created_at)}</span>
                                            </div>
                                        </div>
                                        {ocr.extracted_text && (
                                            <div className="mt-2">
                                                <p className="text-muted-foreground mb-1 text-xs font-medium">Terekstrak:</p>
                                                <p className="bg-background max-h-32 overflow-y-auto rounded p-2 font-mono text-xs whitespace-pre-wrap">
                                                    {ocr.extracted_text}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-sm italic">Belum ada hasil OCR</p>
                        )}
                    </div>

                    <div className="mb-8 space-y-4">
                        <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-primary/10 flex size-8 items-center justify-center rounded-lg">
                                <FileText className="text-primary size-4" />
                            </div>
                            <p className="text-base font-semibold">D. Hasil Quality Control</p>
                        </div>
                        {digitization.qualityControls.length > 0 ? (
                            <div className="space-y-3">
                                {digitization.qualityControls.map((qc) => (
                                    <div key={qc.id} className="bg-muted/50 rounded-lg p-4">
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
                                            <div className="text-muted-foreground text-xs">
                                                <span>{formatDateTime(qc.created_at)}</span>
                                                {qc.user && <span className="ml-3">oleh: {qc.user.name}</span>}
                                            </div>
                                        </div>
                                        {qc.notes && <p className="mt-2 text-sm">{qc.notes}</p>}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-sm italic">Belum ada QC</p>
                        )}
                    </div>

                    <div className="mt-10 grid grid-cols-2 gap-8 text-center text-sm">
                        <div>
                            <p className="mb-12 font-medium">Petugas</p>
                            <p className="mt-16 border-t pt-2">{digitization.creator?.name ?? '_______________'}</p>
                        </div>
                        <div>
                            <p className="mb-12 font-medium">Mengetahui</p>
                            <p className="mt-16 border-t pt-2">_______________</p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
