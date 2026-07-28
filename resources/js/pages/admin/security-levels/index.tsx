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
    { title: 'Master Data', href: '/admin/security-levels' },
    { title: 'Tingkat Keamanan', href: '/admin/security-levels' },
];

interface SecurityLevel {
    id: number;
    kode_keamanan: string;
    nama_tingkat: string;
    level: number;
    deskripsi: string | null;
    is_active: boolean;
}

interface PaginatedData {
    data: SecurityLevel[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

const levelLabels: Record<number, { label: string; icon: string; color: string }> = {
    1: { label: 'Level 1', icon: 'solar:shield-linear', color: 'text-success' },
    2: { label: 'Level 2', icon: 'solar:shield-linear', color: 'text-warning' },
    3: { label: 'Level 3', icon: 'solar:shield-linear', color: 'text-error' },
    4: { label: 'Level 4', icon: 'solar:danger-triangle-linear', color: 'text-error' },
};

export default function SecurityLevelsIndex({
    securityLevels,
    stats,
    filters,
}: {
    securityLevels: PaginatedData;
    stats: { total_levels: number; active_levels: number; inactive_levels: number; total_archives: number };
    filters: { search?: string; is_active?: string };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/security-levels', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tingkat Keamanan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:shield-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tingkat Keamanan (SKKA)</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Daftar tingkat keamanan arsip</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-4">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total SKKA</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats?.total_levels ?? 0}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:shield-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Aktif</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats?.active_levels ?? 0}</p>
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Nonaktif</p>
                                <p className="text-error mt-1 text-2xl font-bold tracking-tight">{stats?.inactive_levels ?? 0}</p>
                            </div>
                            <span className="from-error/20 to-error/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:forbidden-circle-linear" className="text-error size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip Terkait</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">{stats?.total_archives ?? 0}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:archive-linear" className="text-info size-6" />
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
                                        placeholder="Cari kode / nama tingkat..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                        }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <select
                                    value={filters?.is_active ?? ''}
                                    onChange={(e) => applyFilter('is_active', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-32 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua</option>
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                            </div>
                            <Link
                                href="/admin/security-levels/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah SKKA
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {securityLevels.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Kode</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Nama Tingkat
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Level
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Status
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {securityLevels.data.map((item) => {
                                            const lv = levelLabels[item.level] ?? {
                                                label: `Level ${item.level}`,
                                                icon: 'solar:shield-linear',
                                                color: 'text-muted-foreground',
                                            };
                                            return (
                                                <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                            {item.kode_keamanan}
                                                        </code>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <Link
                                                            href={`/admin/security-levels/${item.id}`}
                                                            className="text-primary font-medium hover:underline"
                                                        >
                                                            {item.nama_tingkat}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${lv.color}`}>
                                                            <Icon icon={lv.icon} className="size-3.5" />
                                                            {lv.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                item.is_active
                                                                    ? 'bg-lightsuccess text-success-emphasis'
                                                                    : 'bg-muted text-muted-foreground'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`mr-1.5 size-1.5 rounded-full ${item.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                                            />
                                                            {item.is_active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <TooltipProvider>
                                                            <div className="flex items-center justify-end gap-1">
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Link
                                                                            href={`/admin/security-levels/${item.id}`}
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
                                                                            href={`/admin/security-levels/${item.id}/edit`}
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
                                                                            onClick={() => setDeleteTarget({ id: item.id, name: item.nama_tingkat })}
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
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => <Icon icon="solar:shield-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada data"
                                description="Belum ada tingkat keamanan yang terdaftar"
                                actionLabel="Tambah SKKA"
                                actionHref="/admin/security-levels/create"
                            />
                        )}

                        {securityLevels.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{securityLevels.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{securityLevels.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{securityLevels.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: securityLevels.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/security-levels?page=${page}${filters?.search ? '&search=' + filters.search : ''}${filters?.is_active !== undefined && filters?.is_active !== '' ? '&is_active=' + filters.is_active : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === securityLevels.current_page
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
                            router.delete(`/admin/security-levels/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus SKKA"
                    message={`Apakah Anda yakin ingin menghapus tingkat keamanan "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
