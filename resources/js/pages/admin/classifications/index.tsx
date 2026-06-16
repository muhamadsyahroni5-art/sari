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
    { title: 'Master Data', href: '/admin/classifications' },
    { title: 'Klasifikasi Arsip', href: '/admin/classifications' },
];

interface Classification {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
    uraian: string | null;
    is_active: boolean;
}

interface PaginatedData {
    data: Classification[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function ClassificationsIndex({
    classifications,
    stats,
    filters,
}: {
    classifications: PaginatedData;
    stats: { total_classifications: number; active_classifications: number; inactive_classifications: number; total_archives: number; total_retentions: number };
    filters: { search?: string; is_active?: string };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ kode: string; name: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/classifications', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Klasifikasi Arsip" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:book-bookmark-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Klasifikasi Arsip</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Daftar klasifikasi arsip</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                    <div className="relative overflow-hidden shadow-none border border-primary/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Klasifikasi</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-primary">{stats?.total_classifications ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                <Icon icon="solar:book-bookmark-linear" className="size-6 text-primary" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-success/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-success/20 to-success/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Aktif</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-success">{stats?.active_classifications ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-success/20 to-success/5">
                                <Icon icon="solar:check-circle-linear" className="size-6 text-success" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-error/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-error/20 to-error/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Nonaktif</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-error">{stats?.inactive_classifications ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-error/20 to-error/5">
                                <Icon icon="solar:forbidden-circle-linear" className="size-6 text-error" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-info/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-info/20 to-info/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total Arsip Terkait</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-info">{stats?.total_archives ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-info/20 to-info/5">
                                <Icon icon="solar:archive-linear" className="size-6 text-info" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-warning/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-warning/20 to-warning/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">JRA Terkait</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-warning">{stats?.total_retentions ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-warning/20 to-warning/5">
                                <Icon icon="solar:document-text-linear" className="size-6 text-warning" />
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
                                        placeholder="Cari kode / nama klasifikasi..."
                                        defaultValue={filters?.search ?? ''}
                                        onKeyDown={(e) => { if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value); }}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-lg border pl-9 pr-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    />
                                </div>
                                <select
                                    value={filters?.is_active ?? ''}
                                    onChange={(e) => applyFilter('is_active', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-32 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua</option>
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                            </div>
                            <Link
                                href="/admin/classifications/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah Klasifikasi
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {classifications.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-ld">
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Kode</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Nama Klasifikasi</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Uraian</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Status</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ld">
                                        {classifications.data.map((item) => (
                                            <tr key={item.kode_klasifikasi} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-6 py-3.5">
                                                    <code className="rounded bg-muted/50 px-2 py-0.5 text-xs font-mono text-muted-foreground">{item.kode_klasifikasi}</code>
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <Link href={`/admin/classifications/${item.kode_klasifikasi}`} className="font-medium text-primary hover:underline">
                                                        {item.nama_klasifikasi}
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-3.5 text-xs text-muted-foreground max-w-xs truncate">
                                                    {item.uraian || <span className="text-muted-foreground/40">&mdash;</span>}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        item.is_active
                                                            ? 'bg-lightsuccess text-success-emphasis'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}>
                                                        <span className={`mr-1.5 size-1.5 rounded-full ${item.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={`/admin/classifications/${item.kode_klasifikasi}`}
                                                            className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                        >
                                                            <Icon icon="solar:eye-linear" className="size-4" />
                                                        </Link>
                                                        <Link
                                                            href={`/admin/classifications/${item.kode_klasifikasi}/edit`}
                                                            className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                        >
                                                            <Icon icon="solar:pen-linear" className="size-4" />
                                                        </Link>
                                                        <button
                                                            onClick={() => setDeleteTarget({ kode: item.kode_klasifikasi, name: item.nama_klasifikasi })}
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
                                icon={() => <Icon icon="solar:book-bookmark-linear" className="size-10 text-muted-foreground/50" />}
                                title="Belum ada data"
                                description="Belum ada klasifikasi arsip yang terdaftar"
                                actionLabel="Tambah Klasifikasi"
                                actionHref="/admin/classifications/create"
                            />
                        )}

                        {classifications.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="font-medium text-foreground">{classifications.from}</span> - <span className="font-medium text-foreground">{classifications.to}</span> dari <span className="font-medium text-foreground">{classifications.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: classifications.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/classifications?page=${page}${filters?.search ? '&search='+filters.search : ''}${filters?.is_active !== undefined && filters?.is_active !== '' ? '&is_active='+filters.is_active : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === classifications.current_page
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
                    onConfirm={() => { if (deleteTarget) { router.delete(`/admin/classifications/${deleteTarget.kode}`); setDeleteTarget(null); } }}
                    title="Hapus Klasifikasi"
                    message={`Apakah Anda yakin ingin menghapus klasifikasi "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}