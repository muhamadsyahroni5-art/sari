import ConfirmDialog from '@/components/confirm-dialog';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface ParentData {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

interface ChildData {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
    level: number;
    is_active: boolean;
}

interface ClassificationData {
    id: number;
    kode_klasifikasi: string;
    nama_klasifikasi: string;
    uraian: string | null;
    is_active: boolean;
    level: number;
    parent_id: number | null;
    parent: ParentData | null;
    children: ChildData[];
}

interface RetentionData {
    id: number;
    jenis_arsip: string;
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
}

export default function ClassificationsShow({
    classification,
    stats,
    retentions,
}: {
    classification: ClassificationData;
    stats: { archive_count: number; retention_count: number };
    retentions: RetentionData[];
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/classifications' },
        { title: 'Klasifikasi Arsip', href: '/admin/classifications' },
        { title: classification.nama_klasifikasi, href: `/admin/classifications/${classification.kode_klasifikasi}` },
    ];

    function getLevelLabel(level: number): string {
        if (level === 1) return 'Root';
        if (level === 2) return 'Sub';
        if (level === 3) return 'Sub-Sub';
        return `Level ${level}`;
    }

    const statCards = [
        { label: 'Total Arsip', value: stats.archive_count, icon: 'solar:archive-linear', color: 'primary' },
        { label: 'JRA Terkait', value: stats.retention_count, icon: 'solar:document-text-linear', color: 'info' },
        { label: 'Sub-Klasifikasi', value: classification.children?.length ?? 0, icon: 'solar:folder-with-files-linear', color: 'warning' },
    ];

    const [deleteTarget, setDeleteTarget] = useState(false);

    const colors: Record<string, { bg: string; text: string; border: string }> = {
        primary: { bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
        success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
        info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
        warning: { bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={classification.nama_klasifikasi} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:book-bookmark-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{classification.nama_klasifikasi}</h1>
                                    <div className="mt-1 flex items-center gap-2">
                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {classification.kode_klasifikasi}
                                        </code>
                                        <span className="bg-muted/50 text-muted-foreground inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10px]">
                                            {getLevelLabel(classification.level)}
                                        </span>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                classification.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${classification.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                            />
                                            {classification.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/classifications/${classification.kode_klasifikasi}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit
                                </Link>
                                <button
                                    onClick={() => setDeleteTarget(true)}
                                    className="bg-error/10 text-error hover:bg-error/20 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-[30px] sm:grid-cols-3 lg:grid-cols-3">
                    {statCards.map(({ label, value, icon, color }) => {
                        const s = colors[color];
                        return (
                            <div
                                key={label}
                                className={`relative overflow-hidden border shadow-none ${s.border} bg-card group w-full cursor-default rounded-lg p-[30px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md`}
                            >
                                <div className="absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50" />
                                <div className="relative z-10 flex items-center justify-between">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
                                        <p className={`mt-1 text-2xl font-bold tracking-tight ${s.text}`}>{value}</p>
                                    </div>
                                    <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${s.bg}`}>
                                        <Icon icon={icon} className={`size-6 ${s.text}`} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Informasi Klasifikasi" subtitle="Detail data klasifikasi arsip">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:tag-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Kode Klasifikasi</p>
                                            <p className="text-sm font-medium">{classification.kode_klasifikasi}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:folder-with-files-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Level</p>
                                            <p className="text-sm font-medium">{getLevelLabel(classification.level)} (Level {classification.level})</p>
                                        </div>
                                    </div>
                                    {classification.parent && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:arrow-up-linear" className="text-muted-foreground mt-0.5 size-4" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Induk</p>
                                                <Link
                                                    href={`/admin/classifications/${classification.parent.kode_klasifikasi}`}
                                                    className="text-primary text-sm font-medium hover:underline"
                                                >
                                                    {classification.parent.kode_klasifikasi} - {classification.parent.nama_klasifikasi}
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:check-circle-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Status</p>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    classification.is_active
                                                        ? 'bg-lightsuccess text-success-emphasis'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                <span
                                                    className={`mr-1.5 size-1.5 rounded-full ${classification.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                                />
                                                {classification.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </div>
                                    {classification.uraian && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:file-text-linear" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Uraian</p>
                                                <p className="text-sm">{classification.uraian}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>

                        {classification.children && classification.children.length > 0 && (
                            <CardBox title="Sub-Klasifikasi" subtitle="Klasifikasi turunan dari item ini">
                                <div className="p-6">
                                    <div className="space-y-1">
                                        {classification.children.map((child) => (
                                            <div
                                                key={child.kode_klasifikasi}
                                                className="hover:bg-lightprimary flex items-center justify-between rounded-lg p-2.5 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:folder-with-files-linear" className="text-primary size-4 shrink-0" />
                                                    <div>
                                                        <Link
                                                            href={`/admin/classifications/${child.kode_klasifikasi}`}
                                                            className="text-sm font-medium hover:underline"
                                                        >
                                                            {child.nama_klasifikasi}
                                                        </Link>
                                                        <p className="text-muted-foreground text-[10px]">
                                                            {child.kode_klasifikasi} &middot; Level {child.level}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                        child.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    {child.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardBox>
                        )}
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="JRA Terkait" subtitle={`${stats.retention_count} jadwal retensi terdaftar`}>
                            <div className="p-6">
                                {retentions.length > 0 ? (
                                    <div className="space-y-1">
                                        {retentions.map((r) => (
                                            <div
                                                key={r.id}
                                                className="hover:bg-lightprimary flex items-center justify-between rounded-lg p-2.5 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:document-text-linear" className="text-primary size-4 shrink-0" />
                                                    <div>
                                                        <p className="text-sm font-medium">{r.jenis_arsip}</p>
                                                        <p className="text-muted-foreground text-[10px]">
                                                            {r.retensi_aktif_tahun}th aktif / {r.retensi_inaktif_tahun}th inaktif &middot;{' '}
                                                            {r.nasib_akhir}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:document-text-linear" className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Tidak ada JRA untuk klasifikasi ini</p>
                                    </div>
                                )}
                            </div>
                        </CardBox>
                    </div>
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="card-title">Aksi Cepat</h3>
                                <p className="text-muted-foreground mt-0.5 text-xs">Navigasi ke halaman terkait</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    href={`/admin/classifications/${classification.kode_klasifikasi}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit Klasifikasi
                                </Link>
                                <Link
                                    href="/admin/classifications"
                                    className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:arrow-left-linear" className="size-4" />
                                    Kembali
                                </Link>
                            </div>
                        </div>
                    </div>
                </CardBox>
                <ConfirmDialog
                    open={deleteTarget}
                    onClose={() => setDeleteTarget(false)}
                    onConfirm={() => {
                        router.delete(`/admin/classifications/${classification.kode_klasifikasi}`);
                        setDeleteTarget(false);
                    }}
                    title="Hapus Klasifikasi"
                    message={`Apakah Anda yakin ingin menghapus klasifikasi "${classification.nama_klasifikasi}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
