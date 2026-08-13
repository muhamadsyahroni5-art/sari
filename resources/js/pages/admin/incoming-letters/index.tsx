import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Surat Masuk', href: '/admin/incoming-letters' },
];

interface Classification {
    nama_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
    kode_unit: string;
}
interface User {
    name: string;
}

interface LetterFile {
    id: number;
    nama_file: string;
}

interface IncomingLetter {
    id: number;
    nomor_agenda: string;
    kode_klasifikasi: string;
    perihal: string;
    pengirim: string;
    nomor_surat: string;
    tanggal_surat: string;
    status: string;
    files: LetterFile[];
    classification: Classification | null;
    unitTujuan: Unit | null;
    creator: User | null;
}

interface PaginatedData {
    data: IncomingLetter[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Stats {
    total: number;
    menunggu: number;
    diverifikasi: number;
    diproses: number;
}

const statusConfig: Record<string, { label: string; classes: string }> = {
    draft: { label: 'Draft', classes: 'bg-muted text-muted-foreground' },
    registered: { label: 'Teregistrasi', classes: 'bg-lightinfo text-info' },
    verified: { label: 'Terverifikasi', classes: 'bg-lightsuccess text-success' },
    disposition: { label: 'Disposisi', classes: 'bg-lightwarning text-warning' },
    review: { label: 'Review', classes: 'bg-lightwarning text-warning' },
    approval: { label: 'Approval', classes: 'bg-lightprimary text-primary' },
    signed: { label: 'Ditandatangani', classes: 'bg-lightsuccess text-success' },
    sent: { label: 'Terkirim', classes: 'bg-lightsuccess text-success' },
    archived: { label: 'Diarsipkan', classes: 'bg-muted text-muted-foreground' },
    completed: { label: 'Selesai', classes: 'bg-lightsuccess text-success' },
};

interface Filters {
    search?: string;
    status?: string;
    dari_tanggal?: string;
    sampai_tanggal?: string;
    kode_unit_tujuan?: string;
}

export default function IncomingLettersIndex({
    letters,
    stats,
    filters,
    units,
}: {
    letters: PaginatedData;
    stats: Stats;
    filters: Filters;
    units: Unit[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/incoming-letters', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function resetFilters() {
        router.get('/admin/incoming-letters', {}, { preserveState: true, replace: true });
    }

    const exportParams = new URLSearchParams();
    if (filters.dari_tanggal) exportParams.set('dari_tanggal', filters.dari_tanggal);
    if (filters.sampai_tanggal) exportParams.set('sampai_tanggal', filters.sampai_tanggal);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Surat Masuk" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:letter-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Surat Masuk</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Kelola surat masuk yang diterima</p>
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
                                <Icon icon="solar:letter-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-warning/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-warning/20 to-warning/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Menunggu</p>
                                <p className="text-warning mt-1 text-2xl font-bold tracking-tight">{stats.menunggu}</p>
                            </div>
                            <span className="from-warning/20 to-warning/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:hourglass-linear" className="text-warning size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Terverifikasi</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats.diverifikasi}</p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:check-circle-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Diproses</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">{stats.diproses}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:refresh-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex max-w-xl min-w-[250px] flex-1 flex-wrap items-center gap-3">
                                <div className="relative min-w-[160px] flex-1">
                                    <Icon
                                        icon="solar:search-linear"
                                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Cari no surat / perihal / pengirim..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                        }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <div className="relative">
                                    <input
                                        type="date"
                                        lang="id-ID" value={filters?.dari_tanggal ?? ''}
                                        onChange={(e) => applyFilter('dari_tanggal', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-36 rounded-lg border py-2 pr-9 pl-3 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Dari tgl"
                                        title="Dari tanggal"
                                    />
                                    <Icon
                                        icon="solar:calendar-linear"
                                        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                                    />
                                </div>
                                <div className="relative">
                                    <input
                                        type="date"
                                        lang="id-ID" value={filters?.sampai_tanggal ?? ''}
                                        onChange={(e) => applyFilter('sampai_tanggal', e.target.value)}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-36 rounded-lg border py-2 pr-9 pl-3 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        placeholder="Sampai tgl"
                                        title="Sampai tanggal"
                                    />
                                    <Icon
                                        icon="solar:calendar-linear"
                                        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                                    />
                                </div>
                                <select
                                    value={filters?.status ?? ''}
                                    onChange={(e) => applyFilter('status', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-32 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua status</option>
                                    {Object.entries(statusConfig).map(([key, val]) => (
                                        <option key={key} value={key}>
                                            {val.label}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={filters?.kode_unit_tujuan ?? ''}
                                    onChange={(e) => applyFilter('kode_unit_tujuan', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua unit</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit} value={u.kode_unit}>
                                            {u.nama_unit}
                                        </option>
                                    ))}
                                </select>
                                {(filters?.search ||
                                    filters?.status ||
                                    filters?.dari_tanggal ||
                                    filters?.sampai_tanggal ||
                                    filters?.kode_unit_tujuan) && (
                                    <button onClick={resetFilters} className="text-muted-foreground hover:text-foreground text-xs underline">
                                        Reset
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm">
                                            <Icon icon="solar:export-linear" className="size-4" />
                                            Ekspor
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <a href={`/admin/incoming-letters/export/pdf?${exportParams}`} target="_blank" rel="noopener" className="flex w-full items-center gap-2">
                                                <Icon icon="solar:file-pdf-linear" className="size-4" />
                                                Export PDF
                                            </a>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <a href={`/admin/incoming-letters/export/excel?${exportParams}`} target="_blank" rel="noopener" className="flex w-full items-center gap-2">
                                                <Icon icon="solar:file-excel-linear" className="size-4" />
                                                Export Excel
                                            </a>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Button variant="default" className="inline-flex items-center gap-2 rounded-lg" asChild>
                                    <Link href="/admin/incoming-letters/create">
                                        <Icon icon="solar:add-circle-linear" className="size-4" />
                                        Tambah Surat Masuk
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {letters.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-16">No. / Klasifikasi</TableHead>
                                            <TableHead>Perihal &amp; File</TableHead>
                                            <TableHead>Pengirim</TableHead>
                                            <TableHead>No. Surat / Tanggal</TableHead>
                                            <TableHead className="text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {letters.data.map((letter) => {
                                            const urut = letter.nomor_agenda?.match(/\/(\d+)$/)?.[1] ?? '';

                                            return (
                                                <TableRow key={letter.id}>
                                                    <TableCell className="align-top">
                                                        <div className="text-sm font-bold">{urut}</div>
                                                        <hr className="my-1" />
                                                        <div className="text-muted-foreground text-xs">{letter.kode_klasifikasi}</div>
                                                    </TableCell>
                                                    <TableCell className="max-w-md align-top">
                                                        <Link href={`/admin/incoming-letters/${letter.id}`} className="font-medium hover:underline">
                                                            {letter.perihal}
                                                        </Link>
                                                        {Array.isArray(letter.files) && letter.files.length > 0 ? (
                                                            <div className="mt-1">
                                                                <span className="text-muted-foreground text-xs">File : </span>
                                                                {letter.files.map((f) => (
                                                                    <a
                                                                        key={f.id}
                                                                        href={`/admin/incoming-letters/${letter.id}/files/${f.id}/preview`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-primary text-xs font-bold hover:underline"
                                                                    >
                                                                        {f.nama_file}
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-muted-foreground/60 mt-1 text-xs italic">Tidak ada file yang diupload</div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground align-top">{letter.pengirim}</TableCell>
                                                    <TableCell className="align-top">
                                                        <div className="text-sm font-medium">{letter.nomor_surat}</div>
                                                        <hr className="my-1" />
                                                        <div className="text-muted-foreground text-xs">{formatDate(letter.tanggal_surat)}</div>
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
                                                                            <Link href={`/admin/incoming-letters/${letter.id}`}>
                                                                                <Icon icon="solar:eye-linear" className="size-4" />
                                                                            </Link>
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Lihat Detail</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            variant="lightprimary"
                                                                            size="icon"
                                                                            className="size-8! rounded-full"
                                                                            asChild
                                                                        >
                                                                            <Link href={`/admin/incoming-letters/${letter.id}/edit`}>
                                                                                <Icon icon="solar:pen-linear" className="size-4" />
                                                                            </Link>
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Edit</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            variant="lighterror"
                                                                            size="icon"
                                                                            className="size-8! rounded-full"
                                                                            onClick={() => setDeleteTarget({ id: letter.id, label: letter.perihal })}
                                                                        >
                                                                            <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Hapus</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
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
                                icon={() => <Icon icon="solar:letter-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada data"
                                description="Belum ada surat masuk yang tercatat"
                                actionLabel="Tambah Surat Masuk"
                                actionHref="/admin/incoming-letters/create"
                            />
                        )}

                        {letters.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{letters.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{letters.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{letters.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: letters.last_page }, (_, i) => i + 1).map((page) => {
                                        const params = new URLSearchParams();
                                        params.set('page', String(page));
                                        if (filters?.search) params.set('search', filters.search);
                                        if (filters?.status) params.set('status', filters.status);
                                        if (filters?.dari_tanggal) params.set('dari_tanggal', filters.dari_tanggal);
                                        if (filters?.sampai_tanggal) params.set('sampai_tanggal', filters.sampai_tanggal);
                                        if (filters?.kode_unit_tujuan) params.set('kode_unit_tujuan', filters.kode_unit_tujuan);

                                        return (
                                            <Link
                                                key={page}
                                                href={`/admin/incoming-letters?${params.toString()}`}
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                    page === letters.current_page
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
                            router.delete(`/admin/incoming-letters/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Surat Masuk"
                    message={`Apakah Anda yakin ingin menghapus surat "${deleteTarget?.label}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
