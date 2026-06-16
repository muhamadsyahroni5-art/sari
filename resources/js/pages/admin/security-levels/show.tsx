import ConfirmDialog from '@/components/confirm-dialog';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface SecurityLevelData {
    id: number;
    kode_keamanan: string;
    nama_tingkat: string;
    level: number;
    deskripsi: string | null;
    is_active: boolean;
}

interface ArchiveData {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

const levelLabels: Record<number, { label: string; icon: string; color: string }> = {
    1: { label: 'Level 1 - Terbuka', icon: 'solar:shield-linear', color: 'text-success' },
    2: { label: 'Level 2 - Terbatas', icon: 'solar:shield-linear', color: 'text-warning' },
    3: { label: 'Level 3 - Rahasia', icon: 'solar:shield-linear', color: 'text-error' },
    4: { label: 'Level 4 - Sangat Rahasia', icon: 'solar:danger-triangle-linear', color: 'text-error' },
};

export default function SecurityLevelsShow({
    securityLevel,
    stats,
    archives,
}: {
    securityLevel: SecurityLevelData;
    stats: { archive_count: number };
    archives: ArchiveData[];
}) {
    const lv = levelLabels[securityLevel.level] ?? {
        label: `Level ${securityLevel.level}`,
        icon: 'solar:shield-linear',
        color: 'text-muted-foreground',
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/security-levels' },
        { title: 'Tingkat Keamanan', href: '/admin/security-levels' },
        { title: securityLevel.nama_tingkat, href: `/admin/security-levels/${securityLevel.id}` },
    ];

    const statCards = [{ label: 'Total Arsip', value: stats.archive_count, icon: 'solar:archive-linear', color: 'primary' }];

    const colors: Record<string, { bg: string; text: string; border: string }> = {
        primary: { bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
        success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
        info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
        warning: { bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    };

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={securityLevel.nama_tingkat} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:shield-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{securityLevel.nama_tingkat}</h1>
                                    <div className="mt-1 flex items-center gap-2">
                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {securityLevel.kode_keamanan}
                                        </code>
                                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${lv.color}`}>
                                            <Icon icon={lv.icon} className="size-3.5" />
                                            {lv.label}
                                        </span>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                securityLevel.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${securityLevel.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                            />
                                            {securityLevel.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/security-levels/${securityLevel.id}/edit`}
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

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-2">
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
                        <CardBox title="Informasi SKKA" subtitle="Detail tingkat keamanan arsip">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:tag-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Kode Keamanan</p>
                                            <p className="text-sm font-medium">{securityLevel.kode_keamanan}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:shield-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Level</p>
                                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${lv.color}`}>
                                                <Icon icon={lv.icon} className="size-3.5" />
                                                {lv.label}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:check-circle-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Status</p>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    securityLevel.is_active
                                                        ? 'bg-lightsuccess text-success-emphasis'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                <span
                                                    className={`mr-1.5 size-1.5 rounded-full ${securityLevel.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
                                                />
                                                {securityLevel.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </div>
                                    {securityLevel.deskripsi && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:file-text-linear" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Deskripsi</p>
                                                <p className="text-sm">{securityLevel.deskripsi}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Arsip Terkait" subtitle={`${stats.archive_count} arsip menggunakan SKKA ini`}>
                            <div className="p-6">
                                {archives.length > 0 ? (
                                    <div className="space-y-1">
                                        {archives.map((a) => (
                                            <div
                                                key={a.id}
                                                className="hover:bg-lightprimary flex items-center justify-between rounded-lg p-2.5 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Icon icon="solar:archive-linear" className="text-primary size-4 shrink-0" />
                                                    <div>
                                                        <p className="text-sm font-medium">{a.judul_arsip}</p>
                                                        <p className="text-muted-foreground text-[10px]">{a.nomor_arsip}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:archive-linear" className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Tidak ada arsip dengan SKKA ini</p>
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
                                    href={`/admin/security-levels/${securityLevel.id}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit SKKA
                                </Link>
                                <Link
                                    href="/admin/security-levels"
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
                        router.delete(`/admin/security-levels/${securityLevel.id}`);
                        setDeleteTarget(false);
                    }}
                    title="Hapus SKKA"
                    message={`Apakah Anda yakin ingin menghapus tingkat keamanan "${securityLevel.nama_tingkat}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
