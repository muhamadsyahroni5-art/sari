import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FileArchive, Pencil, Plus, FileText, CheckCircle2, Clock, AlertTriangle, Search, Trash2, Check, X, MapPin, Eye, Play } from 'lucide-react';
import CardBox from '@/components/shared/CardBox';
import FlashMessages from '@/components/flash-messages';
import EmptyState from '@/components/empty-state';
import ConfirmDialog from '@/components/confirm-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Semua Arsip', href: '/admin/archives' },
];

interface Classification { nama_klasifikasi: string; }
interface Unit { nama_unit: string; }
interface SecurityLevel { nama_tingkat: string; }
interface Creator { name: string; }
interface StorageLocation { display_name: string; }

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
        { label: 'Total Arsip', value: stats.total, text: 'text-primary', bg: 'from-primary/20 to-primary/5', ringBg: 'from-primary/20 to-primary/5' },
        { label: 'Arsip Aktif', value: stats.active, text: 'text-success', bg: 'from-success/20 to-success/5', ringBg: 'from-success/20 to-success/5' },
        { label: 'Arsip Inaktif', value: stats.inactive, text: 'text-warning', bg: 'from-warning/20 to-warning/5', ringBg: 'from-warning/20 to-warning/5' },
        { label: 'Konsep', value: stats.draft, text: 'text-secondary', bg: 'from-secondary/20 to-secondary/5', ringBg: 'from-secondary/20 to-secondary/5' },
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
                                <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                                    <FileArchive className="size-7 text-primary" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">Arsip</h1>
                                    <p className="text-muted-foreground text-xs mt-0.5">Kelola seluruh arsip dinamis — KMA 808/2024</p>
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
                        const Icon = card.label === 'Total Arsip' ? FileArchive
                            : card.label === 'Arsip Aktif' ? CheckCircle2
                            : card.label === 'Arsip Inaktif' ? AlertTriangle
                            : card.label === 'Konsep' ? FileText
                            : Clock;
                        return (
                            <div key={card.label} className="relative overflow-hidden shadow-none border border-ld/60 rounded-lg w-full bg-card p-[30px] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default group">
                                <div className={`absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 group-hover:opacity-50 transition-opacity ${card.ringBg}`} />
                                <div className="flex items-center justify-between relative z-10">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${card.text}`}>{card.value}</p>
                                    </div>
                                    <span className={`flex items-center justify-center size-12 rounded-lg bg-gradient-to-br ${card.bg}`}>
                                        <Icon className={`size-6 ${card.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit">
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
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <div className="relative flex-1 min-w-[200px] max-w-sm">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor / judul arsip..."
                                    defaultValue={filters?.search ?? ''}
                                    onKeyDown={(e) => { if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value); }}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-lg border pl-9 pr-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                            <select
                                value={filters?.status ?? ''}
                                onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-40 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                {STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <select
                                value={filters?.unit ?? ''}
                                onChange={(e) => applyFilter('unit', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-48 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Unit</option>
                                {unitsList.map((u) => (
                                    <option key={u.kode_unit} value={u.kode_unit}>{u.nama_unit}</option>
                                ))}
                            </select>
                            <select
                                value={filters?.tahun ?? ''}
                                onChange={(e) => applyFilter('tahun', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-32 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Tahun</option>
                                {tahunList.map((t) => (
                                    <option key={t} value={String(t)}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {archives.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-ld">
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Nomor Arsip</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Judul Arsip</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Klasifikasi</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Unit</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Tahun</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Lokasi</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Status</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Pembuat</th>
                                            <th className="px-6 py-3.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ld">
                                        {archives.data.map((archive) => {
                                            const sm = STATUS_META[archive.status] ?? { class: 'bg-muted text-muted-foreground', label: archive.status, color: 'bg-muted-foreground', icon: FileText };
                                            const canDelete = archive.status === 'draft' && permissions.includes('archives.delete');
                                            const canVerify = archive.status === 'draft' && permissions.includes('archives.verify');
                                            const canApprove = archive.status === 'verification' && permissions.includes('archives.approve');
                                            return (
                                                <tr key={archive.id} className="hover:bg-muted/20 transition-colors">
                                                    <td className="px-6 py-3.5">
                                                        <code className="rounded bg-muted/50 px-2 py-0.5 text-xs font-mono text-muted-foreground">{archive.nomor_arsip}</code>
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <Link href={`/admin/archives/${archive.id}`} className="font-medium hover:text-primary transition-colors">
                                                            {archive.judul_arsip}
                                                        </Link>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-muted-foreground">{archive.classification?.nama_klasifikasi ?? '-'}</td>
                                                    <td className="px-6 py-3.5 text-muted-foreground">{archive.unit?.nama_unit ?? '-'}</td>
                                                    <td className="px-6 py-3.5 text-muted-foreground">{archive.tahun}</td>
                                                    <td className="px-6 py-3.5 text-muted-foreground">
                                                        {archive.storage_location ? (
                                                            <span className="inline-flex items-center gap-1 text-xs">
                                                                <MapPin className="size-3 text-muted-foreground/60" />
                                                                {archive.storage_location.display_name}
                                                            </span>
                                                        ) : '-'}
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sm.class}`}>
                                                            <span className={`inline-block size-1.5 rounded-full ${sm.color}`} />
                                                            {sm.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3.5 text-muted-foreground">{archive.creator?.name ?? '-'}</td>
                                                    <td className="px-6 py-3.5 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Link
                                                                href={`/admin/archives/${archive.id}`}
                                                                className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-primary"
                                                            >
                                                                <Eye className="size-4" />
                                                            </Link>
                                                            <Link
                                                                href={`/admin/archives/${archive.id}/edit`}
                                                                className="hover:bg-lightprimary inline-flex items-center justify-center size-8 rounded-md text-primary"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                            {canVerify && (
                                                                <button
                                                                    onClick={() => setProcessTarget({ id: archive.id, name: archive.judul_arsip, action: 'verify' })}
                                                                    className="hover:bg-lightsuccess inline-flex items-center justify-center size-8 rounded-md text-success"
                                                                >
                                                                    <Play className="size-4" />
                                                                </button>
                                                            )}
                                                            {canApprove && (
                                                                <>
                                                                    <button
                                                                        onClick={() => setProcessTarget({ id: archive.id, name: archive.judul_arsip, action: 'approve' })}
                                                                        className="hover:bg-lightsuccess inline-flex items-center justify-center size-8 rounded-md text-success"
                                                                    >
                                                                        <Check className="size-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setProcessTarget({ id: archive.id, name: archive.judul_arsip, action: 'reject' })}
                                                                        className="hover:bg-lighterror inline-flex items-center justify-center size-8 rounded-md text-error"
                                                                    >
                                                                        <X className="size-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                            {canDelete && (
                                                                <button
                                                                    onClick={() => setDeleteTarget({ id: archive.id, name: archive.judul_arsip })}
                                                                    className="hover:bg-error/10 inline-flex items-center justify-center size-8 rounded-md text-error"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center py-12">
                                <EmptyState icon={() => <FileArchive className="size-10 text-muted-foreground/50" />} title="Belum ada arsip" description="Belum ada data arsip. Tambahkan arsip baru untuk memulai." actionLabel="Tambah Arsip" actionHref="/admin/archives/create" />
                            </div>
                        )}
                    </div>

                    {archives.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-ld px-6 py-4 text-sm">
                            <span className="text-muted-foreground">
                                Menampilkan <span className="font-medium text-foreground">{archives.from}</span> — <span className="font-medium text-foreground">{archives.to}</span> dari <span className="font-medium text-foreground">{archives.total}</span>
                            </span>
                            <div className="flex gap-1">
                                {Array.from({ length: archives.last_page }, (_, i) => i + 1).map((page) => (
                                    <Link
                                        key={page}
                                        href={`/admin/archives?page=${page}&search=${filters?.search ?? ''}&status=${filters?.status ?? ''}&unit=${filters?.unit ?? ''}&tahun=${filters?.tahun ?? ''}`}
                                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-all ${
                                            page === archives.current_page
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'text-muted-foreground hover:bg-lightprimary hover:text-primary'
                                        }`}
                                    >
                                        {page}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </CardBox>

                <ConfirmDialog
                    open={deleteTarget !== null}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={() => { if (deleteTarget) { router.delete(`/admin/archives/${deleteTarget.id}`); setDeleteTarget(null); } }}
                    title="Hapus Arsip"
                    message={`Apakah Anda yakin ingin menghapus arsip "${deleteTarget?.name}"?`}
                    confirmLabel="Ya, hapus"
                />
                <ConfirmDialog
                    open={processTarget !== null}
                    onClose={() => setProcessTarget(null)}
                    onConfirm={() => {
                        if (!processTarget) return;
                        const route = processTarget.action === 'verify'
                            ? `/admin/archives/${processTarget.id}/verify`
                            : processTarget.action === 'approve'
                                ? `/admin/archives/${processTarget.id}/approve`
                                : `/admin/archives/${processTarget.id}/reject`;
                        router.post(route);
                        setProcessTarget(null);
                    }}
                    title={processTarget?.action === 'verify' ? 'Verifikasi Arsip' : processTarget?.action === 'approve' ? 'Setujui Arsip' : 'Tolak Arsip'}
                    message={
                        processTarget?.action === 'verify'
                            ? `Verifikasi arsip "${processTarget?.name}"?`
                            : processTarget?.action === 'approve'
                                ? `Setujui dan aktifkan arsip "${processTarget?.name}"?`
                                : `Tolak dan kembalikan arsip "${processTarget?.name}" ke status Konsep?`
                    }
                    confirmLabel={processTarget?.action === 'verify' ? 'Ya, verifikasi' : processTarget?.action === 'approve' ? 'Ya, setujui' : 'Ya, tolak'}
                    variant={processTarget?.action === 'reject' ? 'danger' : 'warning'}
                />
            </div>
        </AppLayout>
    );
}
