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
    { title: 'Master Data', href: '/admin/retentions' },
    { title: 'JRA', href: '/admin/retentions' },
];

interface Retention {
    id: number;
    kode_klasifikasi: string;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
    is_active: boolean;
    classification: { nama_klasifikasi: string } | null;
}

interface PaginatedData {
    data: Retention[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function RetentionsIndex({
    retentions,
    stats,
    filters,
}: {
    retentions: PaginatedData;
    stats: { total_retentions: number; active_retentions: number; inactive_retentions: number; total_classifications: number };
    filters: { search?: string; is_active?: string };
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/retentions', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    const nasibLabels: Record<string, { label: string; icon: string; color: string }> = {
        musnah: { label: 'Musnah', icon: 'solar:fire-linear', color: 'text-error' },
        permanen: { label: 'Permanen', icon: 'solar:infinity-linear', color: 'text-primary' },
        dinilai_kembali: { label: 'Dinilai Kembali', icon: 'solar:refresh-linear', color: 'text-warning' },
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="JRA" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:document-text-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Jadwal Retensi Arsip (JRA)</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">Kelola jadwal retensi arsip organisasi</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                    <div className="relative overflow-hidden shadow-none border border-primary/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total JRA</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-primary">{stats?.total_retentions ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                <Icon icon="solar:document-text-linear" className="size-6 text-primary" />
                            </span>
                        </div>
                    </div>
                    <div className="relative overflow-hidden shadow-none border border-success/20 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                        <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br from-success/20 to-success/5 opacity-30 group-hover:opacity-50 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Aktif</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-success">{stats?.active_retentions ?? 0}</p>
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
                                <p className="mt-1 text-2xl font-bold tracking-tight text-error">{stats?.inactive_retentions ?? 0}</p>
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Klasifikasi Terkait</p>
                                <p className="mt-1 text-2xl font-bold tracking-tight text-info">{stats?.total_classifications ?? 0}</p>
                            </div>
                            <span className="flex items-center justify-center size-12 rounded-lg bg-gradient-to-br from-info/20 to-info/5">
                                <Icon icon="solar:book-bookmark-linear" className="size-6 text-info" />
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
                                        placeholder="Cari klasifikasi / jenis arsip..."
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
                                href="/admin/retentions/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Icon icon="solar:add-circle-linear" className="size-4" />
                                Tambah JRA
                            </Link>
                        </div>

                        <FlashMessages success={flash?.success} error={flash?.error} />

                        {retentions.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-ld">
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Klasifikasi</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Jenis Arsip</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Retensi Aktif</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Retensi Inaktif</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Nasib Akhir</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Status</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ld">
                                        {retentions.data.map((retention) => {
                                            const na = nasibLabels[retention.nasib_akhir] ?? { label: retention.nasib_akhir, icon: 'solar:question-circle-linear', color: 'text-muted-foreground' };
                                            return (
                                                <tr key={retention.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <Link href={`/admin/retentions/${retention.id}`} className="font-medium text-primary hover:underline">
                                                            {retention.classification?.nama_klasifikasi ?? '-'}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-3.5">{retention.jenis_arsip}</td>
                                                    <td className="px-6 py-3.5">{retention.retensi_aktif_tahun} tahun</td>
                                                    <td className="px-6 py-3.5">{retention.retensi_inaktif_tahun} tahun</td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${na.color}`}>
                                                            <Icon icon={na.icon} className="size-3.5" />
                                                            {na.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                            retention.is_active
                                                                ? 'bg-lightsuccess text-success-emphasis'
                                                                : 'bg-muted text-muted-foreground'
                                                        }`}>
                                                            <span className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                            {retention.is_active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Link
                                                                href={`/admin/retentions/${retention.id}`}
                                                                className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                            >
                                                                <Icon icon="solar:eye-linear" className="size-4" />
                                                            </Link>
                                                            <Link
                                                                href={`/admin/retentions/${retention.id}/edit`}
                                                                className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-primary"
                                                            >
                                                                <Icon icon="solar:pen-linear" className="size-4" />
                                                            </Link>
                                                            <button
                                                                onClick={() => setDeleteTarget({ id: retention.id, name: retention.jenis_arsip })}
                                                                className="hover:bg-error/10 inline-flex items-center justify-center size-8 rounded-md text-xs font-medium text-error"
                                                            >
                                                                <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={() => <Icon icon="solar:document-text-linear" className="size-10 text-muted-foreground/50" />}
                                title="Belum ada data"
                                description="Belum ada jadwal retensi arsip yang terdaftar"
                                actionLabel="Tambah JRA"
                                actionHref="/admin/retentions/create"
                            />
                        )}

                        {retentions.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="font-medium text-foreground">{retentions.from}</span> - <span className="font-medium text-foreground">{retentions.to}</span> dari <span className="font-medium text-foreground">{retentions.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: retentions.last_page }, (_, i) => i + 1).map((page) => (
                                        <Link
                                            key={page}
                                            href={`/admin/retentions?page=${page}${filters?.search ? '&search='+filters.search : ''}${filters?.is_active !== undefined && filters?.is_active !== '' ? '&is_active='+filters.is_active : ''}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                page === retentions.current_page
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
                    onConfirm={() => { if (deleteTarget) { router.delete(`/admin/retentions/${deleteTarget.id}`); setDeleteTarget(null); } }}
                    title="Hapus JRA"
                    message={`Apakah Anda yakin ingin menghapus JRA "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
