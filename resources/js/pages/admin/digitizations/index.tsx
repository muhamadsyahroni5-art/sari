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
import { formatDate } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Alih Media', href: '/admin/digitizations' },
    { title: 'Registrasi', href: '/admin/digitizations' },
];

interface Archive {
    judul_arsip: string;
}

interface Creator {
    name: string;
}

interface Digitization {
    id: number;
    nomor_register: string;
    status: string;
    jenis_alih_media: string;
    created_at: string;
    archive: Archive | null;
    creator: Creator | null;
}

interface PaginatedData {
    data: Digitization[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Stats {
    total: number;
    register: number;
    in_progress: number;
    verified: number;
    approved: number;
}

const jenisAlihMediaLabel: Record<string, string> = {
    scan: 'Scan',
    foto: 'Foto',
    microfilm: 'Microfilm',
    elektronik: 'Elektronik',
};

const statusConfig: Record<string, { label: string; classes: string }> = {
    register: { label: 'Register', classes: 'bg-lightprimary text-primary' },
    scan: { label: 'Scan', classes: 'bg-lightwarning text-warning' },
    ocr: { label: 'OCR', classes: 'bg-lightinfo text-info' },
    qc: { label: 'QC', classes: 'bg-lightsuccess text-success' },
    revision: { label: 'Revisi', classes: 'bg-lighterror text-error' },
    verification: { label: 'Verifikasi', classes: 'bg-lightwarning text-warning' },
    approved: { label: 'Disetujui', classes: 'bg-lightsuccess text-success' },
};

export default function DigitizationsIndex({
    digitizations,
    stats,
    filters,
}: {
    digitizations: PaginatedData;
    stats: Stats;
    filters: { search?: string; status?: string };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get(
            '/admin/digitizations',
            { ...filters, [key]: value || undefined, page: 1 },
            { preserveState: true, replace: true },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Registrasi Alih Media" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:server-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Registrasi Alih Media</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    Daftar registrasi alih media arsip
                                </p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-5">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats.total}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:server-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-warning/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-warning/20 to-warning/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Register</p>
                                <p className="text-warning mt-1 text-2xl font-bold tracking-tight">{stats.register}</p>
                            </div>
                            <span className="from-warning/20 to-warning/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:clipboard-list-linear" className="text-warning size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                    Diproses
                                </p>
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                    Terverifikasi
                                </p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">
                                    {stats.verified}
                                </p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:check-circle-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                    Disetujui
                                </p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">
                                    {stats.approved}
                                </p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:verified-check-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex max-w-md min-w-[200px] flex-1 items-center gap-3">
                                <div className="relative flex-1">
                                    <Icon
                                        icon="solar:search-linear"
                                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Cari nomor register / arsip..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                applyFilter('search', (e.target as HTMLInputElement).value);
                                            }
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
                                    <option value="register">Register</option>
                                    <option value="scan">Scan</option>
                                    <option value="ocr">OCR</option>
                                    <option value="qc">QC</option>
                                    <option value="revision">Revisi</option>
                                    <option value="verification">Verifikasi</option>
                                    <option value="approved">Disetujui</option>
                                </select>
                            </div>
                            <Link
                                href="/admin/digitizations/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Registrasi
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {digitizations.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">#</TableHead>
                                            <TableHead>No. Register</TableHead>
                                            <TableHead>Arsip</TableHead>
                                            <TableHead>Jenis</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Dibuat Oleh</TableHead>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {digitizations.data.map((d, i) => {
                                            const status = statusConfig[d.status] ?? {
                                                label: d.status,
                                                classes: 'bg-muted text-muted-foreground',
                                            };
                                            const from = ((digitizations.current_page - 1) * digitizations.per_page) + 1;

                                            return (
                                                <TableRow key={d.id}>
                                                    <TableCell className="text-muted-foreground text-xs">
                                                        {from + i}
                                                    </TableCell>
                                                    <TableCell>
                                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                            {d.nomor_register}
                                                        </code>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {d.archive?.judul_arsip ?? (
                                                            <span className="text-muted-foreground/40">&mdash;</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="text-muted-foreground text-xs font-medium">
                                                            {jenisAlihMediaLabel[d.jenis_alih_media] ??
                                                                d.jenis_alih_media}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={`border-0 ${status.classes}`}>
                                                            {status.label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {d.creator?.name ?? (
                                                            <span className="text-muted-foreground/40">&mdash;</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground">
                                                        {formatDate(d.created_at)}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <TooltipProvider>
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button
                                                                        variant="lightprimary"
                                                                        size="icon"
                                                                        className="size-8! rounded-full"
                                                                        asChild
                                                                    >
                                                                        <Link href={`/admin/digitizations/${d.id}`}>
                                                                            <Icon
                                                                                icon="solar:eye-linear"
                                                                                className="size-4"
                                                                            />
                                                                        </Link>
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Lihat Detail</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                            {(d.status === 'register' || d.status === 'revision') && permissions.includes('digitizations.update') && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            variant="lightprimary"
                                                                            size="icon"
                                                                            className="size-8! rounded-full"
                                                                            asChild
                                                                        >
                                                                            <Link href={`/admin/digitizations/${d.id}/edit`}>
                                                                                <Icon
                                                                                    icon="solar:pen-linear"
                                                                                    className="size-4"
                                                                                />
                                                                            </Link>
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Edit</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                            {(d.status === 'register' || d.status === 'revision') && permissions.includes('digitizations.delete') && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            variant="lighterror"
                                                                            size="icon"
                                                                            className="size-8! rounded-full"
                                                                            onClick={() =>
                                                                                setDeleteTarget({
                                                                                    id: d.id,
                                                                                    label: d.nomor_register,
                                                                                })
                                                                            }
                                                                        >
                                                                            <Icon
                                                                                icon="solar:trash-bin-trash-linear"
                                                                                className="size-4"
                                                                            />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Hapus</p>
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
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => (
                                    <Icon
                                        icon="solar:server-linear"
                                        className="text-muted-foreground/50 size-10"
                                    />
                                )}
                                title="Belum ada data"
                                description="Belum ada registrasi alih media yang dibuat"
                                actionLabel="Tambah Registrasi"
                                actionHref="/admin/digitizations/create"
                            />
                        )}

                        {digitizations.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan{' '}
                                    <span className="text-foreground font-medium">
                                        {digitizations.from}
                                    </span>{' '}
                                    -{' '}
                                    <span className="text-foreground font-medium">
                                        {digitizations.to}
                                    </span>{' '}
                                    dari{' '}
                                    <span className="text-foreground font-medium">
                                        {digitizations.total}
                                    </span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from(
                                        { length: digitizations.last_page },
                                        (_, i) => i + 1,
                                    ).map((page) => {
                                        const params = new URLSearchParams();
                                        params.set('page', String(page));
                                        if (filters?.search) params.set('search', filters.search);
                                        if (filters?.status) params.set('status', filters.status);
                                        return (
                                            <Link
                                                key={page}
                                                href={`/admin/digitizations?${params.toString()}`}
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                    page === digitizations.current_page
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
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => {
                        if (deleteTarget) {
                            router.delete(`/admin/digitizations/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Registrasi"
                    message={`Apakah Anda yakin ingin menghapus registrasi "${deleteTarget?.label}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
