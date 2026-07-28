import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
    AlertTriangle,
    Check,
    Eye,
    FileArchive,
    FileText,
    Pencil,
    Plus,
    Search,
    Send,
    ThumbsUp,
    X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Penyusutan', href: '/admin/disposals' },
    { title: 'Usulan Penyusutan', href: '/admin/disposals' },
];

interface Archive {
    id: number;
    judul_arsip: string;
    nomor_arsip: string;
}

interface User {
    id: number;
    name: string;
}

interface Disposal {
    id: number;
    nomor_usul: string;
    jenis: string;
    status: string;
    alasan: string;
    created_at: string;
    archive: Archive | null;
    creator: User | null;
}

interface PaginatedData {
    data: Disposal[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Filters {
    search?: string;
    status?: string;
    jenis?: string;
}

interface Stats {
    total: number;
    identified: number;
    proposed: number;
    reviewed: number;
    approved: number;
    rejected: number;
    destroyed: number;
    transferred: number;
}

const statusLabels: Record<string, string> = {
    identified: 'Draft',
    proposed: 'Diajukan',
    reviewed: 'Direview',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    destroyed: 'Dimusnahkan',
    transferred: 'Ditransfer',
};

const statusColors: Record<string, string> = {
    identified: 'bg-lightwarning text-warning-emphasis',
    proposed: 'bg-lightinfo text-info-emphasis',
    reviewed: 'bg-lightprimary text-primary-emphasis',
    approved: 'bg-lightsuccess text-success-emphasis',
    rejected: 'bg-lighterror text-error-emphasis',
    destroyed: 'bg-muted text-muted-foreground',
    transferred: 'bg-muted text-muted-foreground',
};

const jenisLabels: Record<string, string> = {
    musnah: 'Musnah',
    serah: 'Serah',
};

const STATUS_OPTIONS = [
    { value: '', label: 'Semua Status' },
    { value: 'identified', label: 'Draft' },
    { value: 'proposed', label: 'Diajukan' },
    { value: 'reviewed', label: 'Direview' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
    { value: 'destroyed', label: 'Dimusnahkan' },
    { value: 'transferred', label: 'Ditransfer' },
];

const statCards = [
    { key: 'total', label: 'Total', icon: FileArchive, text: 'text-primary', bg: 'from-primary/20 to-primary/5' },
    { key: 'identified', label: 'Draft', icon: Pencil, text: 'text-warning', bg: 'from-warning/20 to-warning/5' },
    { key: 'proposed', label: 'Diajukan', icon: Send, text: 'text-info', bg: 'from-info/20 to-info/5' },
    { key: 'reviewed', label: 'Direview', icon: Check, text: 'text-primary', bg: 'from-primary/20 to-primary/5' },
    { key: 'approved', label: 'Disetujui', icon: ThumbsUp, text: 'text-success', bg: 'from-success/20 to-success/5' },
    { key: 'rejected', label: 'Ditolak', icon: X, text: 'text-error', bg: 'from-error/20 to-error/5' },
    { key: null, label: 'Terealisasi', icon: FileText, text: 'text-muted-foreground', bg: 'from-muted/20 to-muted/5', composite: true },
];

export default function DisposalsIndex({ disposals, filters, stats }: { disposals: PaginatedData; filters: Filters; stats: Stats }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
    const [searchVal, setSearchVal] = useState(filters.search || '');
    const [rejectTarget, setRejectTarget] = useState<{ id: number; label: string } | null>(null);
    const [rejectNote, setRejectNote] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);

    const canSubmit = permissions.includes('disposals.submit');
    const canReview = permissions.includes('disposals.review');
    const canApprove = permissions.includes('disposals.approve');
    const canReject = permissions.includes('disposals.reject');

    const hasFilters = filters?.search || filters?.status || filters?.jenis;

    function applyFilter(key: string, value: string) {
        router.get('/admin/disposals', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function resetFilters() {
        setSearchVal('');
        router.get('/admin/disposals', {}, { preserveState: true, replace: true });
    }

    function handleSubmit(id: number) {
        router.post(`/admin/disposals/${id}/submit`);
    }

    function handleReview(id: number) {
        router.post(`/admin/disposals/${id}/review`);
    }

    function handleApprove(id: number) {
        router.post(`/admin/disposals/${id}/approve`);
    }

    function handleReject(id: number, label: string) {
        setRejectTarget({ id, label });
        setRejectNote('');
    }

    function confirmReject() {
        if (!rejectTarget) return;
        const data = rejectNote ? { catatan: rejectNote } : {};
        router.post(`/admin/disposals/${rejectTarget.id}/reject`, data);
        setRejectTarget(null);
        setRejectNote('');
    }

    function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Enter') {
            applyFilter('search', (e.target as HTMLInputElement).value);
        }
    }

    const realizedCount = (stats?.destroyed ?? 0) + (stats?.transferred ?? 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Usulan Penyusutan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <FileArchive className="text-primary size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">Usulan Penyusutan</h1>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Kelola usulan penyusutan arsip sesuai JRA</p>
                                </div>
                            </div>
                            <Link
                                href="/admin/disposals/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Plus className="size-4" />
                                Tambah Usulan
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;
                        let value: number;
                        if (card.composite) {
                            value = realizedCount;
                        } else {
                            value = stats?.[card.key as keyof Stats] ?? 0;
                        }
                        return (
                            <div
                                key={card.label}
                                className="border-ld/60 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className={`absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50 ${card.bg}`} />
                                <div className="relative z-10 flex items-center justify-between">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${card.text}`}>{value}</p>
                                    </div>
                                    <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${card.bg}`}>
                                        <Icon className={`size-6 ${card.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <div className="relative max-w-sm min-w-[200px] flex-1">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor usul atau judul arsip..."
                                    value={searchVal}
                                    onChange={(e) => setSearchVal(e.target.value)}
                                    onKeyDown={handleSearchKeyDown}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:outline-none"
                                />
                            </div>
                            <select
                                value={filters?.status ?? ''}
                                onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                {STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters?.jenis ?? ''}
                                onChange={(e) => applyFilter('jenis', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-36 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Jenis</option>
                                <option value="musnah">Musnah</option>
                                <option value="serah">Serah</option>
                            </select>
                            {hasFilters && (
                                <button
                                    onClick={resetFilters}
                                    className="text-muted-foreground hover:text-primary flex items-center gap-1 whitespace-nowrap text-xs font-medium transition-colors"
                                >
                                    <X className="size-3.5" />
                                    Reset
                                </button>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Arsip</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nomor Usul</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Pengusul</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jenis</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Usul</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {disposals.data.map((d) => (
                                        <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5">
                                                {d.archive ? (
                                                    <Link
                                                        href={`/admin/archives/${d.archive.id}`}
                                                        className="hover:text-primary font-medium transition-colors"
                                                    >
                                                        {d.archive.judul_arsip}
                                                    </Link>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                                {d.archive?.nomor_arsip && (
                                                    <code className="bg-muted/50 text-muted-foreground ml-2 rounded px-1.5 py-0.5 font-mono text-[10px]">
                                                        {d.archive.nomor_arsip}
                                                    </code>
                                                )}
                                            </td>
                                            <td className="text-muted-foreground px-6 py-3.5 font-mono text-xs">{d.nomor_usul}</td>
                                            <td className="px-6 py-3.5 text-xs">{d.creator?.name ?? '-'}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${d.jenis === 'musnah' ? 'bg-lighterror text-error-emphasis' : 'bg-lightinfo text-info-emphasis'}`}>
                                                    {jenisLabels[d.jenis] || d.jenis}
                                                </span>
                                            </td>
                                            <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDate(d.created_at)}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[d.status] || 'bg-muted text-muted-foreground'}`}>
                                                    {statusLabels[d.status] || d.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right">
                                                <TooltipProvider>
                                                    <div className="inline-flex items-center gap-1">
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Link
                                                                    href={`/admin/disposals/${d.id}`}
                                                                    className="hover:bg-muted rounded-md p-2 text-xs font-medium text-gray-600 transition-colors"
                                                                >
                                                                    <Eye className="size-4" />
                                                                </Link>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Lihat Detail</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        {d.status === 'identified' && canSubmit && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => handleSubmit(d.id)}
                                                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                                                    >
                                                                        <Send className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Ajukan Usulan</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                        {d.status === 'proposed' && canReview && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => handleReview(d.id)}
                                                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                                                    >
                                                                        <Check className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Review Usulan</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                        {d.status === 'proposed' && canReject && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => handleReject(d.id, d.nomor_usul)}
                                                                        className="hover:bg-lighterror rounded-md p-2 text-xs font-medium text-red-600 transition-colors"
                                                                    >
                                                                        <X className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Tolak Usulan</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                        {d.status === 'reviewed' && canApprove && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => handleApprove(d.id)}
                                                                        className="hover:bg-lightsuccess rounded-md p-2 text-xs font-medium text-green-600 transition-colors"
                                                                    >
                                                                        <ThumbsUp className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Setujui Final</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                        {d.status === 'reviewed' && canReject && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => handleReject(d.id, d.nomor_usul)}
                                                                        className="hover:bg-lighterror rounded-md p-2 text-xs font-medium text-red-600 transition-colors"
                                                                    >
                                                                        <X className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Tolak Usulan</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                    </div>
                                                </TooltipProvider>
                                            </td>
                                        </tr>
                                    ))}
                                    {disposals.data.length === 0 && (
                                        <tr>
                                            <td colSpan={7}>
                                                <EmptyState
                                                    title="Belum ada usulan penyusutan"
                                                    description="Belum ada usulan penyusutan arsip yang dibuat."
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {disposals.last_page > 1 && (
                            <div className="mt-4 flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Menampilkan {disposals.from}-{disposals.to} dari {disposals.total}
                                </span>
                                <div className="flex gap-2">
                                    {Array.from({ length: disposals.last_page }, (_, i) => i + 1).map((page) => {
                                        const params = new URLSearchParams();
                                        params.set('page', String(page));
                                        if (filters?.search) params.set('search', filters.search);
                                        if (filters?.status) params.set('status', filters.status);
                                        if (filters?.jenis) params.set('jenis', filters.jenis);
                                        return (
                                            <Link
                                                key={page}
                                                href={`/admin/disposals?${params.toString()}`}
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                                    page === disposals.current_page
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'hover:bg-lightprimary hover:text-primary'
                                                }`}
                                            >
                                                {page}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </CardBox>

                <ConfirmDialog
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => {
                        if (deleteTarget) {
                            router.delete(`/admin/disposals/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Usulan"
                    message={`Apakah Anda yakin ingin menghapus usulan "${deleteTarget?.label}"?`}
                    confirmLabel="Ya, hapus"
                    cancelLabel="Batal"
                />
            </div>

            {rejectTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { setRejectTarget(null); setRejectNote(''); }} />
                    <div className="border-border relative mx-4 w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl dark:bg-gray-900">
                        <div className="mb-4 flex items-center gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
                                <AlertTriangle className="size-6 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold">Tolak Usulan</h3>
                                <p className="text-muted-foreground mt-0.5 text-sm">
                                    Tolak usulan penyusutan "{rejectTarget.label}". Berikan catatan untuk pengusul:
                                </p>
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="space-y-1.5">
                                <label className="text-muted-foreground text-xs font-medium">Catatan Penolakan</label>
                                <textarea
                                    value={rejectNote}
                                    onChange={(e) => setRejectNote(e.target.value)}
                                    className="border-input focus:ring-ring w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                                    rows={3}
                                    placeholder="Tulis alasan penolakan..."
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-end gap-3">
                            <button
                                onClick={() => { setRejectTarget(null); setRejectNote(''); }}
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={confirmReject}
                                className="bg-red-600 hover:bg-red-700 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
                            >
                                Ya, tolak
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}