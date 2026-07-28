import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { formatDate } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/ocr-results' },
    { title: 'OCR Results', href: '/admin/ocr-results' },
];

interface DigitizationArchive {
    archive: { judul_arsip: string } | null;
    nomor_register: string;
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

interface Stats {
    total: number;
    selesai: number;
    pending: number;
    gagal: number;
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    pending: { label: 'Pending', classes: 'bg-lightwarning text-warning' },
    selesai: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
    gagal: { label: 'Gagal', classes: 'bg-lighterror text-error' },
};

export default function OcrResultsIndex({ ocrResults, stats, filters }: { ocrResults: PaginatedData; stats: Stats; filters: { search?: string; status?: string } }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmId, setConfirmId] = useState<number | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/ocr-results', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="OCR Results" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:scanner-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Hasil OCR</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Hasil pengenalan teks digitalisasi</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-4">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats.total}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:scanner-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Selesai</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats.selesai}</p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:check-circle-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-warning/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-warning/20 to-warning/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Pending</p>
                                <p className="text-warning mt-1 text-2xl font-bold tracking-tight">{stats.pending}</p>
                            </div>
                            <span className="from-warning/20 to-warning/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:hourglass-linear" className="text-warning size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-error/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-error/20 to-error/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Gagal</p>
                                <p className="text-error mt-1 text-2xl font-bold tracking-tight">{stats.gagal}</p>
                            </div>
                            <span className="from-error/20 to-error/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:close-circle-linear" className="text-error size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex max-w-md min-w-[200px] flex-1 items-center gap-3">
                                <div className="relative flex-1">
                                    <Icon icon="solar:search-linear" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        placeholder="Cari arsip..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                        }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <select
                                    value={filters?.status ?? ''}
                                    onChange={(e) => applyFilter('status', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-36 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua status</option>
                                    <option value="pending">Pending</option>
                                    <option value="selesai">Selesai</option>
                                    <option value="gagal">Gagal</option>
                                </select>
                            </div>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {ocrResults.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">#</TableHead>
                                            <TableHead>No. Register</TableHead>
                                            <TableHead>Arsip</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Confidence</TableHead>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {ocrResults.data.map((ocr, i) => {
                                            const status = statusConfig[ocr.status] ?? { label: ocr.status, classes: 'bg-muted text-muted-foreground' };
                                            const from = ((ocrResults.current_page - 1) * ocrResults.per_page) + 1;

                                            return (
                                                <TableRow key={ocr.id}>
                                                    <TableCell className="text-muted-foreground text-xs">{from + i}</TableCell>
                                                    <TableCell>
                                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                            {ocr.digitization?.nomor_register ?? '-'}
                                                        </code>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {ocr.digitization?.archive?.judul_arsip ?? <span className="text-muted-foreground/40">&mdash;</span>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={`border-0 ${status.classes}`}>{status.label}</Badge>
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {ocr.confidence_score !== null ? `${(ocr.confidence_score * 100).toFixed(1)}%` : '-'}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">{formatDate(ocr.created_at)}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Button variant="lightprimary" size="icon" className="size-8! rounded-full" asChild>
                                                                <Link href={`/admin/ocr-results/${ocr.id}`}>
                                                                    <Icon icon="solar:eye-linear" className="size-4" />
                                                                </Link>
                                                            </Button>
                                                            <Button variant="lightwarning" size="icon" className="size-8! rounded-full" onClick={() => setConfirmId(ocr.id)}>
                                                                <Icon icon="solar:refresh-linear" className="size-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => <Icon icon="solar:scanner-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada hasil OCR"
                                description="Belum ada hasil OCR yang tersedia"
                            />
                        )}

                        {ocrResults.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{ocrResults.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{ocrResults.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{ocrResults.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: ocrResults.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/ocr-results?page=${page}${filters?.search ? '&search=' + filters.search : ''}${filters?.status ? '&status=' + filters.status : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === ocrResults.current_page
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-lightprimary hover:text-primary'
                                            }`}
                                        >
                                            {page}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </CardBox>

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
