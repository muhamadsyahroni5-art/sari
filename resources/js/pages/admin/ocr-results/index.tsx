import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Eye, FileText, RefreshCw } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/ocr-results' },
    { title: 'OCR Results', href: '/admin/ocr-results' },
];

interface DigitizationArchive {
    archive: { judul_arsip: string } | null;
}

interface OcrResult {
    id: number;
    status: string;
    confidence_score: number | null;
    created_at: string;
    digitization: DigitizationArchive | null;
}

interface PaginatedData {
    data: OcrResult[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function OcrResultsIndex({ ocrResults }: { ocrResults: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmId, setConfirmId] = useState<number | null>(null);

    function handleReprocess(id: number) {
        setConfirmId(id);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="OCR Results" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Hasil OCR</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Hasil pengenalan teks digitalisasi</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {ocrResults.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama Arsip</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Confidence</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {ocrResults.data.map((ocr) => (
                                    <tr key={ocr.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-6 py-3.5">{ocr.digitization?.archive?.judul_arsip ?? '-'}</td>
                                        <td className="px-6 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    ocr.status === 'selesai'
                                                        ? 'bg-lightsuccess text-success-emphasis'
                                                        : ocr.status === 'gagal'
                                                          ? 'bg-lighterror text-error-emphasis'
                                                          : 'bg-lightwarning text-warning-emphasis'
                                                }`}
                                            >
                                                {ocr.status}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">
                                            {ocr.confidence_score !== null ? `${(ocr.confidence_score * 100).toFixed(1)}%` : '-'}
                                        </td>
                                        <td className="text-muted-foreground px-6 py-3.5">{ocr.created_at}</td>
                                        <td className="px-6 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Link
                                                    href={`/admin/ocr-results/${ocr.id}`}
                                                    className="hover:bg-lightprimary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors"
                                                >
                                                    <Eye className="size-3" />
                                                    Detail
                                                </Link>
                                                <button
                                                    onClick={() => handleReprocess(ocr.id)}
                                                    className="hover:bg-lightprimary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors"
                                                >
                                                    <RefreshCw className="size-3" />
                                                    Reprocess
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <EmptyState icon={FileText} title="Belum ada hasil OCR" description="Belum ada hasil OCR yang tersedia." />
                )}

                {ocrResults.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {ocrResults.from}-{ocrResults.to} dari {ocrResults.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: ocrResults.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/ocr-results?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm transition-all ${
                                        page === ocrResults.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmDialog
                    open={confirmId !== null}
                    onClose={() => setConfirmId(null)}
                    onConfirm={() => {
                        if (confirmId) {
                            router.post(`/admin/ocr-results/${confirmId}/reprocess`);
                        }
                        setConfirmId(null);
                    }}
                    title="Reprocess OCR"
                    message="Reprocess OCR ini?"
                    confirmLabel="Ya, reprocess"
                    variant="warning"
                />
            </div>
        </AppLayout>
    );
}
