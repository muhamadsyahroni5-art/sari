import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { formatDateTime } from '@/lib/utils';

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
    full_text: string | null;
    rekomendasi_nomor_surat: string | null;
    rekomendasi_tanggal: string | null;
    rekomendasi_perihal: string | null;
    error_message: string | null;
    durasi_proses_detik: number | null;
    created_at: string;
    updated_at: string;
    digitization: DigitizationArchive | null;
    digitization_file: { original_name: string | null } | null;
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    pending: { label: 'Pending', classes: 'bg-lightwarning text-warning' },
    selesai: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
    gagal: { label: 'Gagal', classes: 'bg-lighterror text-error' },
};

export default function OcrResultsShow({ ocrResult }: { ocrResult: OcrResult }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    const status = statusConfig[ocrResult.status] ?? { label: ocrResult.status, classes: 'bg-muted text-muted-foreground' };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail OCR" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/ocr-results">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:scanner-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Detail OCR</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Hasil pengenalan teks secara detail</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-1">
                        <CardBox title="Informasi">
                            <div className="divide-ld divide-y p-6">
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Status</span>
                                    <Badge className={`border-0 ${status.classes}`}>{status.label}</Badge>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Confidence Score</span>
                                    <span className="text-sm font-medium">
                                        {ocrResult.confidence_score !== null ? `${(ocrResult.confidence_score * 100).toFixed(2)}%` : '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Durasi Proses</span>
                                    <span className="text-sm font-medium">
                                        {ocrResult.durasi_proses_detik !== null ? `${ocrResult.durasi_proses_detik}s` : '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Tanggal</span>
                                    <span className="text-sm font-medium">{formatDateTime(ocrResult.created_at)}</span>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">Arsip</span>
                                    <span className="text-sm font-medium text-right max-w-[160px] truncate">
                                        {ocrResult.digitization?.archive?.judul_arsip ?? '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">No. Register</span>
                                    <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                        {ocrResult.digitization?.nomor_register ?? '-'}
                                    </code>
                                </div>
                                <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground text-xs">File</span>
                                    <span className="text-sm font-medium text-right max-w-[160px] truncate">
                                        {ocrResult.digitization_file?.original_name ?? '-'}
                                    </span>
                                </div>
                            </div>
                        </CardBox>

                        <CardBox title="Rekomendasi OCR">
                            <div className="divide-ld divide-y p-6">
                                <div className="py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground mb-1 block text-xs">Nomor Surat</span>
                                    <p className="text-sm font-medium">{ocrResult.rekomendasi_nomor_surat ?? '-'}</p>
                                </div>
                                <div className="py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground mb-1 block text-xs">Tanggal</span>
                                    <p className="text-sm font-medium">{ocrResult.rekomendasi_tanggal ?? '-'}</p>
                                </div>
                                <div className="py-3 first:pt-0 last:pb-0">
                                    <span className="text-muted-foreground mb-1 block text-xs">Perihal</span>
                                    <p className="text-sm font-medium">{ocrResult.rekomendasi_perihal ?? '-'}</p>
                                </div>
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6 lg:col-span-2">
                        {ocrResult.error_message && (
                            <CardBox>
                                <div className="border-l-4 border-error bg-lighterror/20 p-6">
                                    <div className="flex items-center gap-2">
                                        <Icon icon="solar:danger-triangle-linear" className="text-error size-5 shrink-0" />
                                        <h2 className="text-error text-sm font-semibold">Error Message</h2>
                                    </div>
                                    <pre className="mt-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">{ocrResult.error_message}</pre>
                                </div>
                            </CardBox>
                        )}

                        {ocrResult.full_text && (
                            <CardBox title="Full Text">
                                <pre className="bg-muted max-h-96 overflow-y-auto rounded-lg p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                                    {ocrResult.full_text}
                                </pre>
                            </CardBox>
                        )}

                        {!ocrResult.full_text && !ocrResult.error_message && (
                            <CardBox>
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Icon icon="solar:scanner-linear" className="text-muted-foreground/30 size-16" />
                                    <p className="text-muted-foreground mt-4 text-sm">Belum ada hasil teks yang tersedia</p>
                                </div>
                            </CardBox>
                        )}

                        <div className="flex justify-end gap-3">
                            <Button variant="outline" asChild>
                                <Link href="/admin/ocr-results">
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </Button>
                            <Button variant="lightwarning" onClick={() => router.post(`/admin/ocr-results/${ocrResult.id}/reprocess`)}>
                                <Icon icon="solar:refresh-linear" className="size-4" />
                                Reprocess
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
