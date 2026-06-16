import ConfirmDialog from '@/components/confirm-dialog';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface PositionData {
    kode_jabatan: string;
    nama_jabatan: string;
    kode_unit: string;
    level: string;
    deskripsi: string | null;
    unit: { kode_unit: string; nama_unit: string } | null;
}

interface UserData {
    id: number;
    name: string;
    email: string;
}

export default function PositionsShow({ position, stats, users }: { position: PositionData; stats: { users_count: number }; users: UserData[] }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Master Data', href: '/admin/positions' },
        { title: 'Jabatan', href: '/admin/positions' },
        { title: position.nama_jabatan, href: `/admin/positions/${position.kode_jabatan}` },
    ];

    const levelBadge: Record<string, { bg: string; text: string; dot: string }> = {
        staff: { bg: 'bg-lightsuccess text-success-emphasis', text: 'text-success-emphasis', dot: 'bg-green-500' },
        kepala: { bg: 'bg-lightprimary text-primary', text: 'text-primary', dot: 'bg-blue-500' },
        wakil: { bg: 'bg-lightwarning text-warning-emphasis', text: 'text-warning-emphasis', dot: 'bg-yellow-500' },
        staff_ahli: { bg: 'bg-lightinfo text-info', text: 'text-info', dot: 'bg-cyan-500' },
    };

    const levelStyle = levelBadge[position.level] ?? { bg: 'bg-muted text-muted-foreground', text: 'text-muted-foreground', dot: 'bg-gray-400' };

    const statCards = [
        { label: 'Total Pengguna', value: stats.users_count, icon: 'solar:user-linear', color: 'primary' },
        { label: 'Unit Terkait', value: position.unit ? 1 : 0, icon: 'solar:buildings-linear', color: 'success' },
    ];

    const colors: Record<string, { bg: string; text: string; border: string }> = {
        primary: { bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
        success: { bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
        info: { bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
        warning: { bg: 'from-warning/20 to-warning/5', text: 'text-warning', border: 'border-warning/20' },
    };

    const [deleteTarget, setDeleteTarget] = useState(false);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={position.nama_jabatan} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:users-group-rounded-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">{position.nama_jabatan}</h1>
                                    <div className="mt-1 flex items-center gap-2">
                                        <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                                            {position.kode_jabatan}
                                        </code>
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${levelStyle.bg}`}>
                                            <span className={`mr-1.5 size-1.5 rounded-full ${levelStyle.dot}`} />
                                            {position.level}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/positions/${position.kode_jabatan}/edit`}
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
                        <CardBox title="Informasi Jabatan" subtitle="Detail data jabatan">
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:tag-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Kode Jabatan</p>
                                            <p className="text-sm font-medium">{position.kode_jabatan}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Icon icon="solar:user-id-linear" className="text-muted-foreground mt-0.5 size-4" />
                                        <div>
                                            <p className="text-muted-foreground text-xs">Level</p>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${levelStyle.bg}`}
                                            >
                                                <span className={`mr-1.5 size-1.5 rounded-full ${levelStyle.dot}`} />
                                                {position.level}
                                            </span>
                                        </div>
                                    </div>
                                    {position.unit && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:buildings-linear" className="text-muted-foreground mt-0.5 size-4" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Unit</p>
                                                <Link
                                                    href={`/admin/units/${position.unit.kode_unit}`}
                                                    className="text-primary text-sm font-medium hover:underline"
                                                >
                                                    {position.unit.nama_unit}
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                    {position.deskripsi && (
                                        <div className="flex items-start gap-3">
                                            <Icon icon="solar:file-text-linear" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                            <div>
                                                <p className="text-muted-foreground text-xs">Deskripsi</p>
                                                <p className="text-sm">{position.deskripsi}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardBox>
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <CardBox title="Pengguna" subtitle={`${stats.users_count} pengguna terdaftar`}>
                            <div className="p-6">
                                {users.length > 0 ? (
                                    <div className="space-y-1">
                                        {users.map((user) => (
                                            <div
                                                key={user.id}
                                                className="hover:bg-lightprimary flex items-center gap-3 rounded-lg p-2.5 transition-colors"
                                            >
                                                <div className="from-primary/20 to-primary/5 text-primary flex size-8 items-center justify-center rounded-full bg-gradient-to-br">
                                                    <Icon icon="solar:user-linear" className="size-4" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium">{user.name}</p>
                                                    <p className="text-muted-foreground text-xs">{user.email}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                                        <Icon icon="solar:user-linear" className="text-muted-foreground/40 size-8" />
                                        <p className="text-muted-foreground text-sm">Tidak ada pengguna di jabatan ini</p>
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
                                    href={`/admin/positions/${position.kode_jabatan}/edit`}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                                >
                                    <Icon icon="solar:pen-linear" className="size-4" />
                                    Edit Jabatan
                                </Link>
                                <Link
                                    href="/admin/positions"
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
                        router.delete(`/admin/positions/${position.kode_jabatan}`);
                        setDeleteTarget(false);
                    }}
                    title="Hapus Jabatan"
                    message={`Apakah Anda yakin ingin menghapus jabatan "${position.nama_jabatan}"?`}
                    confirmLabel="Ya, hapus"
                />
            </div>
        </AppLayout>
    );
}
