import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertTriangle, Check, CheckCircle2, Clock, Eye, FileArchive, FileText, MapPin, Pencil, Play, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Semua Arsip', href: '/admin/archives' },
];

interface Classification {
    nama_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
}
interface SecurityLevel {
    nama_tingkat: string;
}
interface Creator {
    name: string;
}
interface StorageLocation {
    display_name: string;
}

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    status: string;
    tahun: number;
    classification: Classification | null;
    unit: Unit | null;
    securityLevel: SecurityLevel | null;
    creator: Creator | null;
    storage_location: StorageLocation | null;
}

interface PaginatedArchives {
    data: Archive[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Stats {
    total: number;
    active: number;
    inactive: number;
    draft: number;
    verification: number;
}

interface Filters {
    search?: string;
    status?: string;
    unit?: string;
    tahun?: string;
}

interface UnitOption {
    kode_unit: string;
    nama_unit: string;
}

const STATUS_OPTIONS = [
    { value: '', label: 'Semua Status' },
    { value: 'draft', label: 'Konsep' },
    { value: 'verification', label: 'Verifikasi' },
    { value: 'active', label: 'Aktif' },
    { value: 'inactive', label: 'Inaktif' },
    { value: 'vital', label: 'Vital' },
    { value: 'permanent', label: 'Permanen' },
    { value: 'destroyed', label: 'Musnah' },
];

const STATUS_META: Record<string, { class: string; label: string; color: string; icon: typeof FileText }> = {
    draft: { class: 'bg-lightsecondary text-secondary-emphasis', label: 'Konsep', color: 'bg-secondary', icon: FileText },
    verification: { class: 'bg-lightinfo text-info-emphasis', label: 'Verifikasi', color: 'bg-info', icon: Clock },
    active: { class: 'bg-lightsuccess text-success-emphasis', label: 'Aktif', color: 'bg-success', icon: CheckCircle2 },
    inactive: { class: 'bg-lightwarning text-warning-emphasis', label: 'Inaktif', color: 'bg-warning', icon: AlertTriangle },
    vital: { class: 'bg-lighterror text-error-emphasis', label: 'Vital', color: 'bg-error', icon: AlertTriangle },
    permanent: { class: 'bg-lightinfo text-info-emphasis', label: 'Permanen', color: 'bg-info', icon: FileArchive },
    destroyed: { class: 'bg-lighterror text-error-emphasis', label: 'Musnah', color: 'bg-error', icon: AlertTriangle },
};

export default function ArchivesIndex({
    archives,
    stats,
    filters = {},
    unitsList = [],
    tahunList = [],
}: {
    archives: PaginatedArchives;
    stats: Stats;
    filters?: Filters;
    unitsList?: UnitOption[];
    tahunList?: number[];
}) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const permissions = (props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
    const [processTarget, setProcessTarget] = useState<{ id: number; name: string; action: string } | null>(null);

    function applyFilter(key: string, value: string) {
        router.get('/admin/archives', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    const statCards = [
        {
            label: 'Total Arsip',
            value: stats.total,
            text: 'text-primary',
            bg: 'from-primary/20 to-primary/5',
            ringBg: 'from-primary/20 to-primary/5',
        },
        {
            label: 'Arsip Aktif',
            value: stats.active,
            text: 'text-success',
            bg: 'from-success/20 to-success/5',
            ringBg: 'from-success/20 to-success/5',
        },
        {
            label: 'Arsip Inaktif',
            value: stats.inactive,
            text: 'text-warning',
            bg: 'from-warning/20 to-warning/5',
            ringBg: 'from-warning/20 to-warning/5',
        },
        {
            label: 'Konsep',
            value: stats.draft,
            text: 'text-secondary',
            bg: 'from-secondary/20 to-secondary/5',
            ringBg: 'from-secondary/20 to-secondary/5',
        },
        { label: 'Perlu Verifikasi', value: stats.verification, text: 'text-info', bg: 'from-info/20 to-info/5', ringBg: 'from-info/20 to-info/5' },
    ];

    const tabs = [
        { label: 'Semua Arsip', href: '/admin/archives', active: true },
        { label: 'Arsip Aktif', href: '/admin/archives/aktif', active: false },
        { label: 'Arsip Inaktif', href: '/admin/archives/inaktif', active: false },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Semua Arsip" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <FileArchive className="text-primary size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">Arsip</h1>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Kelola seluruh arsip dinamis — KMA 808/2024</p>
                                </div>
                            </div>
                            <Link
                                href="/admin/archives/create"
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                            >
                                <Plus className="size-4" />
                                Tambah Arsip
                            </Link>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {statCards.map((card) => {
                        const Icon =
                            card.label === 'Total Arsip'
                                ? FileArchive
                                : card.label === 'Arsip Aktif'
                                  ? CheckCircle2
                                  : card.label === 'Arsip Inaktif'
                                    ? AlertTriangle
                                    : card.label === 'Konsep'
                                      ? FileText
                                      : Clock;
                        return (
                            <div
                                key={card.label}
                                className="border-ld/60 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div
                                    className={`absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50 ${card.ringBg}`}
                                />
                                <div className="relative z-10 flex items-center justify-between">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${card.text}`}>{card.value}</p>
                                    </div>
                                    <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${card.bg}`}>
                                        <Icon className={`size-6 ${card.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="bg-muted flex w-fit gap-1 rounded-lg p-1">
                    {tabs.map((tab) => (
                        <Link
                            key={tab.label}
                            href={tab.href}
                            className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                                tab.active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {tab.label}
                        </Link>
                    ))}
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <div className="relative max-w-sm min-w-[200px] flex-1">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor / judul arsip..."
                                    defaultValue={filters?.search ?? ''}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                    }}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-lg border py-2 pr-3 pl-9 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                            <select
                                value={filters?.status ?? ''}
                                onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-40 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                {STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters?.unit ?? ''}
                                onChange={(e) => applyFilter('unit', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-48 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Unit</option>
                                {unitsList.map((u) => (
                                    <option key={u.kode_unit} value={u.kode_unit}>
                                        {u.nama_unit}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters?.tahun ?? ''}
                                onChange={(e) => applyFilter('tahun', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-32 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Tahun</option>
                                {tahunList.map((t) => (
                                    <option key={t} value={String(t)}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {archives.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Nomor Arsip
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Judul Arsip
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Klasifikasi
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Unit</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Tahun
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Lokasi
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Status
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                                Pembuat
                                            </th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {archives.data.map((archive) => {
                                            const sm = STATUS_META[archive.status] ?? {
                                                class: 'bg-muted text-muted-foreground',
                                                label: archive.status,
                                                color: 'bg-muted-foreground',
                                                icon: FileText,
                                            };
                                            const canDelete = archive.status === 'draft' && permissions.includes('archives.delete');
                                            const canVerify = archive.status === 'draft' && permissions.includes('archives.verify');
                                            const canApprove = archive.status === 'verification' && permissions.includes('archives.approve');
                                            return (
                                                <tr key={archive.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                                            {archive.nomor_arsip}
                                                        </code>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <Link
                                                            href={`/admin/archives/${archive.id}`}
                                                            className="hover:text-primary font-medium transition-colors"
                                                        >
                                                            {archive.judul_arsip}
                                                        </Link>
                                                    </td>
                                                    <td className="text-muted-foreground px-6 py-3.5">
                                                        {archive.classification?.nama_klasifikasi ?? '-'}
                                                    </td>
                                                    <td className="text-muted-foreground px-6 py-3.5">{archive.unit?.nama_unit ?? '-'}</td>
                                                    <td className="text-muted-foreground px-6 py-3.5">{archive.tahun}</td>
                                                    <td className="text-muted-foreground px-6 py-3.5">
                                                        {archive.storage_location ? (
                                                            <span className="inline-flex items-center gap-1 text-xs">
                                                                <MapPin className="text-muted-foreground/60 size-3" />
                                                                {archive.storage_location.display_name}
                                                            </span>
                                                        ) : (
                                                            '-'
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sm.class}`}
                                                        >
                                                            <span className={`inline-block size-1.5 rounded-full ${sm.color}`} />
                                                            {sm.label}
                                                        </span>
                                                    </td>
                                                    <td className="text-muted-foreground px-6 py-3.5">{archive.creator?.name ?? '-'}</td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <TooltipProvider>
                                                            <div className="flex items-center justify-end gap-1">
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Link
                                                                            href={`/admin/archives/${archive.id}`}
                                                                            className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                                        >
                                                                            <Eye className="size-4" />
                                                                        </Link>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Lihat Detail</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Link
                                                                            href={`/admin/archives/${archive.id}/edit`}
                                                                            className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md"
                                                                        >
                                                                            <Pencil className="size-4" />
                                                                        </Link>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>
                                                                        <p>Edit Arsip</p>
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                                {canVerify && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <button
                                                                                onClick={() =>
                                                                                    setProcessTarget({
                                                                                        id: archive.id,
                                                                                        name: archive.judul_arsip,
                                                                                        action: 'verify',
                                                                                    })
                                                                                }
                                                                                className="hover:bg-lightsuccess text-success inline-flex size-8 items-center justify-center rounded-md"
                                                                            >
                                                                                <Play className="size-4" />
                                                                            </button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>
                                                                            <p>Verifikasi</p>
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                                {canApprove && (
                                                                    <>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <button
                                                                                    onClick={() =>
                                                                                        setProcessTarget({
                                                                                            id: archive.id,
                                                                                            name: archive.judul_arsip,
                                                                                            action: 'approve',
                                                                                        })
                                                                                    }
                                                                                    className="hover:bg-lightsuccess text-success inline-flex size-8 items-center justify-center rounded-md"
                                                                                >
                                                                                    <Check className="size-4" />
                                                                                </button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>
                                                                                <p>Setujui</p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <button
                                                                                    onClick={() =>
                                                                                        setProcessTarget({
                                                                                            id: archive.id,
                                                                                            name: archive.judul_arsip,
                                                                                            action: 'reject',
                                                                                        })
                                                                                    }
                                                                                    className="hover:bg-lighterror text-error inline-flex size-8 items-center justify-center rounded-md"
                                                                                >
                                                                                    <X className="size-4" />
                                                                                </button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent>
                                                                                <p>Tolak</p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    </>
                                                                )}
                                                                {canDelete && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <button
                                                                                onClick={() => setDeleteTarget({ id: archive.id, name: archive.judul_arsip })}
                                                                                className="hover:bg-error/10 text-error inline-flex size-8 items-center justify-center rounded-md"
                                                                            >
                                                                                <Trash2 className="size-4" />
                                                                            </button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>
                                                                            <p>Hapus Arsip</p>
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                )}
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
                            <div className="flex items-center justify-center py-12">
                                <EmptyState
                                    icon={() => <FileArchive className="text-muted-foreground/50 size-10" />}
                                    title="Belum ada arsip"
                                    description="Belum ada data arsip. Tambahkan arsip baru untuk memulai."
                                    actionLabel="Tambah Arsip"
                                    actionHref="/admin/archives/create"
                                />
                            </div>
                        )}
                    </div>

                    {archives.last_page > 1 && (
                        <div className="border-ld flex items-center justify-between border-t px-6 py-4 text-sm">
                            <span className="text-muted-foreground">
                                Menampilkan <span className="text-foreground font-medium">{archives.from}</span> —{' '}
                                <span className="text-foreground font-medium">{archives.to}</span> dari{' '}
                                <span className="text-foreground font-medium">{archives.total}</span>
                            </span>
                            <div className="flex gap-1">
                                {Array.from({ length: archives.last_page }, (_, i) => i + 1).map((page) => {
                                    const params = new URLSearchParams();
                                    params.set('page', String(page));
                                    if (filters?.search) params.set('search', filters.search);
                                    if (filters?.status) params.set('status', filters.status);
                                    if (filters?.unit) params.set('unit', filters.unit);
                                    if (filters?.tahun) params.set('tahun', filters.tahun);
                                    return (
                                        <Link
                                            key={page}
                                            href={`/admin/archives?${params.toString()}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-all ${
                                                page === archives.current_page
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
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
                </CardBox>

                <ConfirmDialog
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => {
                        if (deleteTarget) {
                            router.delete(`/admin/archives/${deleteTarget.id}`);
                            setDeleteTarget(null);
                        }
                    }}
                    title="Hapus Arsip"
                    message={`Apakah Anda yakin ingin menghapus arsip "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
                <ConfirmDialog
                    open={processTarget !== null}
                    onClose={() => setProcessTarget(null)}
                    onConfirm={() => {
                        if (!processTarget) return;
                        const route =
                            processTarget.action === 'verify'
                                ? `/admin/archives/${processTarget.id}/verify`
                                : processTarget.action === 'approve'
                                  ? `/admin/archives/${processTarget.id}/approve`
                                  : `/admin/archives/${processTarget.id}/reject`;
                        router.post(route);
                        setProcessTarget(null);
                    }}
                    title={
                        processTarget?.action === 'verify'
                            ? 'Verifikasi Arsip'
                            : processTarget?.action === 'approve'
                              ? 'Setujui Arsip'
                              : 'Tolak Arsip'
                    }
                    message={
                        processTarget?.action === 'verify'
                            ? `Verifikasi arsip "${processTarget?.name}"?`
                            : processTarget?.action === 'approve'
                              ? `Setujui dan aktifkan arsip "${processTarget?.name}"?`
                              : `Tolak dan kembalikan arsip "${processTarget?.name}" ke status Konsep?`
                    }
                    confirmLabel={
                        processTarget?.action === 'verify' ? 'Ya, verifikasi' : processTarget?.action === 'approve' ? 'Ya, setujui' : 'Ya, tolak'
                    }
                    variant={processTarget?.action === 'reject' ? 'danger' : 'warning'}
                />
            </div>
        </AppLayout>
    );
}
