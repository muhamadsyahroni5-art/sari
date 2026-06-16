import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';
import ConfirmDialog from '@/components/confirm-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/storage-locations' },
    { title: 'Lokasi Penyimpanan', href: '/admin/storage-locations' },
];

interface Location {
    id: number;
    ruang: string;
    rak: string | null;
    box: string | null;
    map: string | null;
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
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:map-point-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Lokasi Penyimpanan</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Kelola master lokasi penyimpanan arsip (Ruang, Rak, Box, Map)</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-2">
                    <div className="relative overflow-hidden shadow-none border border-primary/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Lokasi</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-primary">{stats?.total_locations ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                <Icon icon="solar:map-point-linear" className="size-6 text-primary" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-info/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-info/20 to-info/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-info">{stats?.total_archives ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-info/20 to-info/5">
                                <Icon icon="solar:archive-linear" className="size-6 text-info" />
                            </span>
                        </div>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md">
                                <div className="relative flex-1">
                                    <Icon icon="solar:search-linear" className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Cari ruang, rak, box, map..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => { if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value); }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-lg border pl-9 pr-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                            </div>
                            <Link
                                href="/admin/storage-locations/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Lokasi
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {locations.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-ld">
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Display Name</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Ruang</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Rak</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Box</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Map</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Tanggal Dibuat</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ld">
                                        {locations.data.map((loc) => (
                                            <tr key={loc.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5">
                                                    <Link href={`/admin/storage-locations/${loc.id}`} className="font-medium text-primary hover:underline">
                                                        {loc.display_name}
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-3.5 text-muted-foreground">{loc.ruang}</td>
                                                <td className="px-6 py-3.5 text-muted-foreground">{loc.rak ?? '-'}</td>
                                                <td className="px-6 py-3.5 text-muted-foreground">{loc.box ?? '-'}</td>
                                                <td className="px-6 py-3.5 text-muted-foreground">{loc.map ?? '-'}</td>
                                                <td className="px-6 py-3.5 text-xs text-muted-foreground">{loc.created_at}</td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={`/admin/storage-locations/${loc.id}`}
                                                            className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                        >
                                                            <Icon icon="solar:eye-linear" className="size-4" />
                                                        </Link>
                                                        <Link
                                                            href={`/admin/storage-locations/${loc.id}/edit`}
                                                            className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                        >
                                                            <Icon icon="solar:pen-linear" className="size-4" />
                                                        </Link>
                                                        <button
                                                            onClick={() => setDeleteTarget({ id: loc.id, name: loc.display_name })}
                                                            className="hover:bg-error/10 inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-error"
                                                        >
                                                            <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => <Icon icon="solar:map-point-linear" className="size-10 text-muted-foreground/50" />}
                                title="Belum ada data"
                                description="Belum ada lokasi penyimpanan yang terdaftar"
                                actionLabel="Tambah Lokasi"
                                actionHref="/admin/storage-locations/create"
                            />
                        )}

                        {locations.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="font-medium text-foreground">{locations.from}</span> - <span className="font-medium text-foreground">{locations.to}</span> dari <span className="font-medium text-foreground">{locations.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: locations.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/storage-locations?page=${page}${filters?.search ? '&search='+filters.search : ''}`}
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
                    onConfirm={() => { if (deleteTarget) { router.delete(`/admin/storage-locations/${deleteTarget.id}`); setDeleteTarget(null); } }}
                    title="Hapus Lokasi Penyimpanan"
                    message={`Apakah Anda yakin ingin menghapus lokasi "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
