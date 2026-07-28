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
    stats: { total_retentions: number; active_retentions: number; inactive_retentions: number; musnah_retentions: number; permanen_retentions: number; dinilai_kembali_retentions: number; total_classifications: number };
    filters: { search?: string; is_active?: string; duplicates?: string; nasib_akhir?: string };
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
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:document-text-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Jadwal Retensi Arsip (JRA)</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Kelola jadwal retensi arsip organisasi</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid grid-cols-2 gap-[30px] sm:grid-cols-3 lg:grid-cols-4">
                    <div className="border-primary/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-primary/20 to-primary/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Total JRA</p>
                                <p className="text-primary mt-1 text-2xl font-bold tracking-tight">{stats?.total_retentions ?? 0}</p>
                            </div>
                            <span className="from-primary/20 to-primary/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:document-text-linear" className="text-primary size-6" />
                            </span>
                        </div>
                    </div>
                    <div className="border-success/20 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="from-success/20 to-success/5 absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Aktif</p>
                                <p className="text-success mt-1 text-2xl font-bold tracking-tight">{stats?.active_retentions ?? 0}</p>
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
                                <p className="text-error mt-1 text-2xl font-bold tracking-tight">{stats?.inactive_retentions ?? 0}</p>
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
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Klasifikasi Terkait</p>
                                <p className="text-info mt-1 text-2xl font-bold tracking-tight">{stats?.total_classifications ?? 0}</p>
                            </div>
                            <span className="from-info/20 to-info/5 flex size-12 items-center justify-center rounded-lg bg-gradient-to-br">
                                <Icon icon="solar:book-bookmark-linear" className="text-info size-6" />
                            </span>
                        </div>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-1 flex-wrap items-center gap-3">
                                <div className="relative min-w-[250px] flex-1">
                                    <Icon
                                        icon="solar:search-linear"
                                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Cari klasifikasi / jenis arsip..."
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
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="1">Aktif</option>
                                    <option value="0">Nonaktif</option>
                                </select>
                                <select
                                    value={filters?.nasib_akhir ?? ''}
                                    onChange={(e) => applyFilter('nasib_akhir', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-48 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Semua Nasib Akhir</option>
                                    <option value="musnah">Musnah</option>
                                    <option value="permanen">Permanen</option>
                                    <option value="dinilai_kembali">Dinilai Kembali</option>
                                </select>
                                <button
                                    onClick={() => applyFilter('duplicates', filters?.duplicates ? '' : '1')}
                                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                        filters?.duplicates
                                            ? 'bg-warning/10 text-warning border-warning/30 border'
                                            : 'hover:bg-muted border border-transparent'
                                    }`}
                                >
                                    <Icon icon="solar:copy-linear" className="size-4" />
                                    Duplikat
                                </button>
                            </div>
                            <Link
                                href="/admin/retentions/import"
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                <Icon icon="solar:upload-linear" className="size-4" />
                                Import Excel
                            </Link>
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
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Klasifikasi
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Jenis Arsip
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Retensi Aktif
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Retensi Inaktif
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Nasib Akhir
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
                                        {retentions.data.map((retention) => {
                                            const na = nasibLabels[retention.nasib_akhir] ?? {
                                                label: retention.nasib_akhir,
                                                icon: 'solar:question-circle-linear',
                                                color: 'text-muted-foreground',
                                            };
                                            return (
                                                <tr key={retention.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <Link
                                                            href={`/admin/retentions/${retention.id}`}
                                                            className="text-primary font-medium hover:underline"
                                                        >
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
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                retention.is_active
                                                                    ? 'bg-lightsuccess text-success-emphasis'
                                                                    : 'bg-muted text-muted-foreground'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`mr-1.5 size-1.5 rounded-full ${retention.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                                            />
                                                            {retention.is_active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <TooltipProvider>
                                                            <div className="flex items-center justify-end gap-1">
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Link
                                                                            href={`/admin/retentions/${retention.id}`}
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
                                                                            href={`/admin/retentions/${retention.id}/edit`}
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
                                                                            onClick={() => setDeleteTarget({ id: retention.id, name: retention.jenis_arsip })}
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
                                icon={() => <Icon icon="solar:document-text-linear" className="text-muted-foreground/50 size-10" />}
                                title="Belum ada data"
                                description="Belum ada jadwal retensi arsip yang terdaftar"
                                actionLabel="Tambah JRA"
                                actionHref="/admin/retentions/create"
                            />
                        )}

                        {retentions.last_page > 1 && (
                            <div className="flex items-center justify-between pt-4 text-sm">
                                <span className="text-muted-foreground text-xs">
                                    Menampilkan <span className="text-foreground font-medium">{retentions.from}</span> -{' '}
                                    <span className="text-foreground font-medium">{retentions.to}</span> dari{' '}
                                    <span className="text-foreground font-medium">{retentions.total}</span>
                                </span>
                                <div className="flex gap-1">
                                    {Array.from({ length: retentions.last_page }, (_, i) => i + 1).map((page) => {
                                        const params = new URLSearchParams();
                                        params.set('page', String(page));
                                        if (filters?.search) params.set('search', filters.search);
                                        if (filters?.is_active !== undefined && filters?.is_active !== '') params.set('is_active', filters.is_active!);
                                        if (filters?.nasib_akhir) params.set('nasib_akhir', filters.nasib_akhir);
                                        if (filters?.duplicates) params.set('duplicates', '1');
                                        return (
                                            <Link
                                                key={page}
                                                href={`/admin/retentions?${params.toString()}`}
                                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium ${
                                                    page === retentions.current_page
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
                            router.delete(`/admin/retentions/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus JRA"
                    message={`Apakah Anda yakin ingin menghapus JRA "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
