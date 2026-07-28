import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/positions' },
    { title: 'Jabatan', href: '/admin/positions' },
];

interface Unit {
    kode_unit: string;
    nama_unit: string;
}

interface Position {
    kode_jabatan: string;
    nama_jabatan: string;
    kode_unit: string;
    level: string;
    deskripsi: string | null;
    unit: { nama_unit: string } | null;
    users_count?: number;
}

interface PaginatedData {
    data: Position[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

const levelBadge: Record<string, { bg: string; text: string; dot: string }> = {
    staff: { bg: 'bg-lightsuccess text-success-emphasis', text: 'text-success-emphasis', dot: 'bg-green-500' },
    kepala: { bg: 'bg-lightprimary text-primary', text: 'text-primary', dot: 'bg-blue-500' },
    wakil: { bg: 'bg-lightwarning text-warning-emphasis', text: 'text-warning-emphasis', dot: 'bg-yellow-500' },
    staff_ahli: { bg: 'bg-lightinfo text-info', text: 'text-info', dot: 'bg-cyan-500' },
};

function LevelBadge({ level }: { level: string }) {
    const style = levelBadge[level] ?? { bg: 'bg-muted text-muted-foreground', text: 'text-muted-foreground', dot: 'bg-gray-400' };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg}`}>
            <span className={`mr-1.5 size-1.5 rounded-full ${style.dot}`} />
            {level}
        </span>
    );
}

export default function PositionsIndex({
    positions,
    stats,
    filters,
    units,
}: {
    positions: PaginatedData;
    stats: { total_positions: number; total_units: number; total_users: number; default_level: number };
    filters: { search?: string; kode_unit?: string };
    units: Unit[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ kode: string; name: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/positions', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Jabatan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:users-group-rounded-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Jabatan</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Kelola data jabatan dalam organisasi</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Jabatan</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats?.total_positions ?? 0}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:users-group-rounded-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Unit dengan Jabatan</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats?.total_units ?? 0}</p>
                            </div>
                            <span className="from-success/20 to-success/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:buildings-linear" className="text-success size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Pengguna</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">{stats?.total_users ?? 0}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:user-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-warning/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-warning/20 to-warning/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Level Staff</p>
                                <p className="text-warning mt-1 text-2xl font-bold tracking-tight">{stats?.default_level ?? 0}</p>
                            </div>
                            <span className="from-warning/20 to-warning/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:user-id-linear" className="text-warning size-6" />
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
                                        placeholder="Cari kode / nama jabatan..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                        }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <select
                                    value={filters?.kode_unit ?? ''}
                                    onChange={(e) => applyFilter('kode_unit', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-44 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Unit</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit} value={u.kode_unit}>
                                            {u.nama_unit}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <Link
                                href="/admin/positions/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Jabatan
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {positions.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Kode</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Nama Jabatan
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Unit</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Level
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {positions.data.map((position) => (
                                            <tr key={position.kode_jabatan} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5">
                                                    <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                        {position.kode_jabatan}
                                                    </code>
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <Link
                                                        href={`/admin/positions/${position.kode_jabatan}`}
                                                        className="text-primary font-medium hover:underline"
                                                    >
                                                        {position.nama_jabatan}
                                                    </Link>
                                                </td>
                                                <td className="text-muted-foreground px-6 py-3.5 text-xs">{position.unit?.nama_unit ?? '-'}</td>
                                                <td className="px-6 py-3.5">
                                                    <LevelBadge level={position.level} />
                                                </td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <TooltipProvider>
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link
                                                                        href={`/admin/positions/${position.kode_jabatan}`}
                                                                        className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                    >
                                                                        <Icon icon="solar:eye-linear" className="size-4" />
                                                                    </Link>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Lihat Detail</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link
                                                                        href={`/admin/positions/${position.kode_jabatan}/edit`}
                                                                        className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                    >
                                                                        <Icon icon="solar:pen-linear" className="size-4" />
                                                                    </Link>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Edit</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() =>
                                                                            setDeleteTarget({ kode: position.kode_jabatan, name: position.nama_jabatan })
                                                                        }
                                                                        className="hover:bg-error/10 text-error inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                    >
                                                                        <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Hapus</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </div>
                                                    </TooltipProvider>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => <Icon icon="solar:users-group-rounded-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada data"
                                description="Belum ada jabatan yang terdaftar"
                                actionLabel="Tambah Jabatan"
                                actionHref="/admin/positions/create"
                            />
                        )}

                        {positions.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{positions.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{positions.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{positions.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: positions.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/positions?page=${page}${filters?.search ? '&search=' + filters.search : ''}${filters?.kode_unit ? '&kode_unit=' + filters.kode_unit : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === positions.current_page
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
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => {
                        if (deleteTarget) {
                            router.delete(`/admin/positions/${deleteTarget.kode}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Jabatan"
                    message={`Apakah Anda yakin ingin menghapus jabatan "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
