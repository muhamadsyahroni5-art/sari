import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dispositions' },
    { title: 'Disposisi', href: '/admin/dispositions' },
];

interface IncomingLetter { perihal: string }
interface User { name: string }
interface Unit { nama_unit: string; kode_unit: string }
interface Disposition {
    id: number; nomor_disposisi: string | null; status: string; created_at: string;
    catatan_instruksi: string | null; deadline_tindak_lanjut: string | null;
    incoming_letter: IncomingLetter | null;
    dari_user: User | null;
    kepada_unit: Unit | null;
    units: Unit[];
}

interface PaginatedData {
    data: Disposition[]; current_page: number; last_page: number; per_page: number; total: number; from: number; to: number;
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    new: { label: 'Baru', classes: 'bg-lightwarning text-warning' },
    read: { label: 'Dibaca', classes: 'bg-lightprimary text-primary' },
    in_progress: { label: 'Diproses', classes: 'bg-lightinfo text-info' },
    completed: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
    cancelled: { label: 'Dibatalkan', classes: 'bg-lighterror text-error' },
};

export default function DispositionsIndex({ dispositions, stats, filters, units }: { dispositions: PaginatedData; stats: Record<string, number>; filters: Record<string, string>; units: Unit[] }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/dispositions', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function resetFilters() {
        router.get('/admin/dispositions', {}, { preserveState: true, replace: true });
    }

    function handleComplete(id: number) {
        setConfirmAction(() => () => router.post(`/admin/dispositions/${id}/complete`));
        setConfirmOpen(true);
    }

    function handleCancel(id: number) {
        setConfirmAction(() => () => router.post(`/admin/dispositions/${id}/cancel`));
        setConfirmOpen(true);
    }

    const hasFilters = filters?.search || filters?.status || filters?.kepada_kode_unit || filters?.dari_tanggal || filters?.sampai_tanggal;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Disposisi" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:notes-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Disposisi</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Kelola disposisi surat masuk</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-5">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats.total}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:notes-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-warning/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-warning/20 to-warning/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Baru</p>
                                <p className="text-warning mt-1 text-2xl font-bold tracking-tight">{stats.new}</p>
                            </div>
                            <span className="from-warning/20 to-warning/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:hourglass-linear" className="text-warning size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Diproses</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">{stats.in_progress}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:refresh-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Selesai</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats.completed}</p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:check-circle-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-error/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-error/20 to-error/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Dibatalkan</p>
                                <p className="text-error mt-1 text-2xl font-bold tracking-tight">{stats.cancelled}</p>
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
                            <div className="flex max-w-xl min-w-[250px] flex-1 flex-wrap items-center gap-3">
                                <div className="relative flex-1 min-w-[160px]">
                                    <Icon icon="solar:search-linear" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                    <input
                                        type="text" placeholder="Cari perihal / nomor disposisi..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => { if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value); }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <input
                                    type="date" value={filters?.dari_tanggal ?? ''}
                                    onChange={(e) => applyFilter('dari_tanggal', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full max-w-[150px] rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <input
                                    type="date" value={filters?.sampai_tanggal ?? ''}
                                    onChange={(e) => applyFilter('sampai_tanggal', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full max-w-[150px] rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <select
                                    value={filters?.status ?? ''}
                                    onChange={(e) => applyFilter('status', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full max-w-[140px] rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="new">Baru</option>
                                    <option value="read">Dibaca</option>
                                    <option value="in_progress">Diproses</option>
                                    <option value="completed">Selesai</option>
                                    <option value="cancelled">Dibatalkan</option>
                                </select>
                                <select
                                    value={filters?.kepada_kode_unit ?? ''}
                                    onChange={(e) => applyFilter('kepada_kode_unit', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full max-w-[160px] rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Unit</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                    ))}
                                </select>
                                {hasFilters && (
                                    <button onClick={resetFilters} className="text-muted-foreground hover:text-primary flex items-center gap-1 whitespace-nowrap text-xs font-medium transition-colors">
                                        <Icon icon="solar:restart-linear" className="size-3.5" />
                                        Reset
                                    </button>
                                )}
                            </div>
                            <Button asChild>
                                <Link href="/admin/dispositions/create">
                                    <Icon icon="solar:add-circle-linear" className="size-4" />
                                    Tambah Disposisi
                                </Link>
                            </Button>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>No. Disposisi</TableHead>
                                    <TableHead>Perihal Surat</TableHead>
                                    <TableHead>Dari</TableHead>
                                    <TableHead>Unit Tujuan</TableHead>
                                    <TableHead>Jenis</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Deadline</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {dispositions.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9}>
                                            <EmptyState title="Belum ada disposisi" description="Belum ada disposisi surat masuk yang dibuat." />
                                        </TableCell>
                                    </TableRow>
                                )}
                                {dispositions.data.map((d) => {
                                    const s = statusConfig[d.status] ?? { label: d.status, classes: 'bg-muted text-muted-foreground' };
                                    const deadline = d.deadline_tindak_lanjut ? new Date(d.deadline_tindak_lanjut) : null;
                                    const isOverdue = deadline && deadline < new Date() && d.status !== 'completed' && d.status !== 'cancelled';
                                    const unitNames = d.units?.length
                                        ? d.units.map((u) => u.nama_unit).join(', ')
                                         : d.kepada_unit?.nama_unit ?? '-';
                                    return (
                                        <TableRow key={d.id}>
                                            <TableCell className="font-mono text-xs">{d.nomor_disposisi ?? '-'}</TableCell>
                                            <TableCell className="font-medium">{d.incoming_letter?.perihal ?? '-'}</TableCell>
                                            <TableCell>{d.dari_user?.name ?? '-'}</TableCell>
                                            <TableCell className="text-xs max-w-[200px] truncate" title={unitNames}>{unitNames}</TableCell>
                                            <TableCell>
                                                <Badge className="border-0 bg-lightprimary text-primary text-xs">
                                                    {d.jenis_instruksi ?? 'disposisi'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`border-0 ${s.classes}`}>{s.label}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {deadline ? (
                                                    <span className={isOverdue ? 'text-error font-medium text-xs' : 'text-muted-foreground text-xs'}>
                                                        {deadline.toLocaleDateString('id-ID')}
                                                    </span>
                                                ) : <span className="text-muted-foreground/50 text-xs">-</span>}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-xs">{d.created_at ? new Date(d.created_at).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <TooltipProvider>
                                                <div className="inline-flex items-center gap-1">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="size-8 rounded-full" asChild>
                                                                <Link href={`/admin/dispositions/${d.id}`}>
                                                                    <Icon icon="solar:eye-linear" className="size-4" />
                                                                </Link>
                                                            </Button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Lihat Detail</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                    {d.status === 'new' && (
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="size-8 rounded-full text-success hover:text-success" onClick={() => handleComplete(d.id)}>
                                                                    <Icon icon="solar:check-circle-linear" className="size-4" />
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Selesaikan</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    )}
                                                    {(d.status === 'new' || d.status === 'in_progress') && (
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="size-8 rounded-full text-error hover:text-error" onClick={() => handleCancel(d.id)}>
                                                                    <Icon icon="solar:close-circle-linear" className="size-4" />
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Batalkan</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    )}
                                                </div>
                                            </TooltipProvider>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        {dispositions.last_page > 1 && (
                            <div className="mt-4 flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Menampilkan {dispositions.from}-{dispositions.to} dari {dispositions.total}
                                </span>
                                <div className="flex gap-2">
                                    {Array.from({ length: dispositions.last_page }, (_, i) => i + 1).map((page) => {
                                        const params = new URLSearchParams();
                                        params.set('page', String(page));
                                        if (filters?.search) params.set('search', filters.search);
                                        if (filters?.status) params.set('status', filters.status);
                                        if (filters?.dari_tanggal) params.set('dari_tanggal', filters.dari_tanggal);
                                        if (filters?.sampai_tanggal) params.set('sampai_tanggal', filters.sampai_tanggal);
                                        if (filters?.kepada_kode_unit) params.set('kepada_kode_unit', filters.kepada_kode_unit);

                                        return (
                                            <Link
                                                key={page}
                                                href={`/admin/dispositions?${params.toString()}`}
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                    page === dispositions.current_page
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:bg-lightprimary hover:text-primary'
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
                    open={confirmOpen}
                    onClose={() => setConfirmOpen(false)}
                    onConfirm={() => { if (confirmAction) confirmAction(); setConfirmOpen(false); }}
                    title="Konfirmasi"
                    message="Apakah Anda yakin ingin melanjutkan?"
                />
            </div>
        </AppLayout>
    );
}
