import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/storage-locations' },
    { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
];

interface Location {
    id: number;
    kode_boks: string | null;
    ruang: string;
    rak: string | null;
    box: string | null;
    jenis_lokasi: string;
    keterangan: string | null;
    display_name: string;
    created_at: string;
}

interface PaginatedLocations {
    data: Location[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function StorageLocationsIndex({
    locations,
    stats,
    filters,
}: {
    locations: PaginatedLocations;
    stats: { total_locations: number; total_archives: number };
    filters: { search?: string };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/storage-locations', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Lokasi Penyimpanan" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:map-point-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Lokasi Penyimpanan</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Kelola master boks penyimpanan arsip (Ruang, Rak, Boks)</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-2">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Lokasi</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats?.total_locations ?? 0}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:map-point-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-info/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-info/20 to-info/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip</p>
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
                                        placeholder="Cari kode boks, ruang, rak, box..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                        }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                            </div>
                            <Link
                                href="/admin/storage-locations/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Boks
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {locations.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Kode Boks
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Ruang
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Rak</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Box</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Tanggal Dibuat
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {locations.data.map((loc) => (
                                            <tr key={loc.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5">
                                                    <Link
                                                        href={`/admin/storage-locations/${loc.id}`}
                                                        className="text-primary font-medium hover:underline"
                                                    >
                                                        {loc.kode_boks ?? '-'}
                                                    </Link>
                                                    <div className="text-muted-foreground text-[11px]">
                                                        {loc.jenis_lokasi === 'inactive' ? 'Inaktif' : 'Aktif'}
                                                    </div>
                                                </td>
                                                <td className="text-muted-foreground px-6 py-3.5">{loc.ruang}</td>
                                                <td className="text-muted-foreground px-6 py-3.5">{loc.rak ?? '-'}</td>
                                                <td className="text-muted-foreground px-6 py-3.5">{loc.box ?? '-'}</td>
                                                <td className="text-muted-foreground px-6 py-3.5 text-xs">{formatDate(loc.created_at)}</td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <TooltipProvider>
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link
                                                                        href={`/admin/storage-locations/${loc.id}`}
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
                                                                        href={`/admin/storage-locations/${loc.id}/edit`}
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
                                                                        onClick={() => setDeleteTarget({ id: loc.id, name: loc.display_name })}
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
                                icon={() => <Icon icon="solar:map-point-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada data"
                                description="Belum ada boks penyimpanan yang terdaftar"
                                actionLabel="Tambah Boks"
                                actionHref="/admin/storage-locations/create"
                            />
                        )}

                        {locations.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{locations.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{locations.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{locations.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: locations.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/storage-locations?page=${page}${filters?.search ? '&search=' + filters.search : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === locations.current_page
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
                            router.delete(`/admin/storage-locations/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Lokasi Penyimpanan"
                    message={`Apakah Anda yakin ingin menghapus lokasi "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
